// Draws a picture as a 3D relief: a fine mesh pushed towards the camera by a
// depth map, so a moving camera sees real parallax. Plain WebGL2, no library.
//
// From the starting camera position the relief lines up exactly with the
// flat picture, so it can replace an <img> without a visible jump.

const GRID_X = 600;
const GRID_Y = 375;
const MAX_PIXEL_RATIO = 2;

const VERTEX_SHADER = `#version 300 es
in vec2 aUv;
uniform sampler2D uDepth;
uniform mat4 uViewProjection;
uniform vec3 uOrigin;       // where the picture was "taken" from
uniform vec2 uPlaneSize;
uniform float uDepthScale;  // 1 / nearFraction - 1
out vec2 vUv;
out float vNearness;

void main() {
  vUv = aUv;
  vNearness = textureLod(uDepth, aUv, 0.0).r;
  vec3 onPlane = vec3((aUv.x - 0.5) * uPlaneSize.x, (0.5 - aUv.y) * uPlaneSize.y, 0.0);
  // Slide the point along its line of sight towards the starting camera.
  float fraction = 1.0 / (1.0 + vNearness * uDepthScale);
  vec3 position = uOrigin + (onPlane - uOrigin) * fraction;
  gl_Position = uViewProjection * vec4(position, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
in vec2 vUv;
in float vNearness;
uniform sampler2D uImage;
uniform sampler2D uDepth;
uniform vec2 uDepthTexel;
uniform float uMove;  // 0 at rest, 1 at the end of the camera move
out vec4 fragColor;

void main() {
  // Where the depth map jumps, the mesh is a stretched face joining a near
  // edge to what is behind it. Paint those faces with the far side's colour
  // so they read as more background, not as a smear of the near object.
  vec2 o = uDepthTexel * 1.5;
  vec2 slope = vec2(
    texture(uDepth, vUv + vec2(o.x, 0.0)).r - texture(uDepth, vUv - vec2(o.x, 0.0)).r,
    texture(uDepth, vUv + vec2(0.0, o.y)).r - texture(uDepth, vUv - vec2(0.0, o.y)).r);
  float steep = length(slope);
  float edge = smoothstep(0.02, 0.08, steep) * smoothstep(0.0, 0.1, uMove);
  vec2 uv = vUv - slope / max(steep, 1e-5) * uDepthTexel * 6.0 * edge;

  // Things close to the lens lose focus as the camera closes in.
  float blur = uMove * smoothstep(0.55, 1.0, vNearness) * 2.5;
  fragColor = vec4(texture(uImage, uv, blur).rgb, 1.0);
}`;

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load ${url}`));
    image.src = url;
  });
}

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader failed to compile: ${log}`);
  }
  return shader;
}

function createProgram(gl) {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.bindAttribLocation(program, 0, 'aUv');
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`Shader program failed to link: ${log}`);
  }
  return program;
}

// A flat grid of points; the vertex shader gives it its relief.
function createGrid(gl) {
  const uvs = new Float32Array((GRID_X + 1) * (GRID_Y + 1) * 2);
  let i = 0;
  for (let y = 0; y <= GRID_Y; y++) {
    for (let x = 0; x <= GRID_X; x++) {
      uvs[i++] = x / GRID_X;
      uvs[i++] = y / GRID_Y;
    }
  }
  const indices = new Uint32Array(GRID_X * GRID_Y * 6);
  i = 0;
  for (let y = 0; y < GRID_Y; y++) {
    for (let x = 0; x < GRID_X; x++) {
      const a = y * (GRID_X + 1) + x;
      const b = a + 1;
      const c = a + GRID_X + 1;
      const d = c + 1;
      indices[i++] = a;
      indices[i++] = c;
      indices[i++] = b;
      indices[i++] = b;
      indices[i++] = c;
      indices[i++] = d;
    }
  }

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const uvBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const indexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return { vao, uvBuffer, indexBuffer, count: indices.length };
}

function createTexture(gl, image, { mipmaps }) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  // Keep the pixels exactly as they are in the file, top row first.
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  if (mipmaps) {
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const anisotropy = gl.getExtension('EXT_texture_filter_anisotropic');
    if (anisotropy) {
      const max = gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
      gl.texParameterf(gl.TEXTURE_2D, anisotropy.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, max));
    }
  } else {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  }
  return texture;
}

// 4x4 matrices, column-major, as WebGL expects.
function perspective(fovY, aspect, near, far) {
  const f = 1 / Math.tan(fovY / 2);
  const range = 1 / (near - far);
  return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * range, -1, 0, 0, 2 * far * near * range, 0];
}

function lookAt(eye, target) {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  const zl = Math.hypot(zx, zy, zz) || 1;
  zx /= zl;
  zy /= zl;
  zz /= zl;
  // x = up × z, with up = (0, 1, 0)
  let xx = zz;
  let xz = -zx;
  const xl = Math.hypot(xx, xz) || 1;
  xx /= xl;
  xz /= xl;
  // y = z × x
  const yx = zy * xz;
  const yy = zz * xx - zx * xz;
  const yz = -zy * xx;
  return [
    xx, yx, zx, 0,
    0, yy, zy, 0,
    xz, yz, zz, 0,
    -(xx * eye[0] + xz * eye[2]),
    -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
    -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
    1,
  ];
}

function multiply(a, b) {
  const out = new Float32Array(16);
  for (let column = 0; column < 4; column++) {
    for (let row = 0; row < 4; row++) {
      let sum = 0;
      for (let k = 0; k < 4; k++) sum += a[k * 4 + row] * b[column * 4 + k];
      out[column * 4 + row] = sum;
    }
  }
  return out;
}

// Returns null when WebGL2 is not available. Throws if an asset fails to load.
//   options: { imageUrl, depthUrl, fov (degrees), nearFraction, onContextLost }
export async function createDepthScene(canvas, options) {
  const gl = canvas.getContext('webgl2', {
    antialias: true,
    alpha: false,
    depth: true,
    powerPreference: 'high-performance',
  });
  if (!gl) return null;

  const [image, depth] = await Promise.all([loadImage(options.imageUrl), loadImage(options.depthUrl)]);

  const program = createProgram(gl);
  const grid = createGrid(gl);
  const imageTexture = createTexture(gl, image, { mipmaps: true });
  const depthTexture = createTexture(gl, depth, { mipmaps: false });
  const uniforms = {};
  for (const name of ['uImage', 'uDepth', 'uViewProjection', 'uOrigin', 'uPlaneSize', 'uDepthScale', 'uDepthTexel', 'uMove']) {
    uniforms[name] = gl.getUniformLocation(program, name);
  }

  const fovY = (options.fov * Math.PI) / 180;
  // The picture plane is 1 unit tall, centred on the origin, facing +z.
  const plane = [image.naturalWidth / image.naturalHeight, 1];
  let aspect = 1;
  let distance = 1; // starting distance of the camera from the plane
  let lost = false;
  let pixelRatioCap = MAX_PIXEL_RATIO;

  function onLost(event) {
    event.preventDefault();
    lost = true;
    options.onContextLost?.();
  }
  canvas.addEventListener('webglcontextlost', onLost);

  gl.useProgram(program);
  gl.uniform1i(uniforms.uImage, 0);
  gl.uniform1i(uniforms.uDepth, 1);
  gl.uniform2f(uniforms.uPlaneSize, plane[0], plane[1]);
  gl.uniform1f(uniforms.uDepthScale, 1 / options.nearFraction - 1);
  gl.uniform2f(uniforms.uDepthTexel, 1 / depth.naturalWidth, 1 / depth.naturalHeight);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0.043, 0.078, 0.149, 1); // night sky, --color-bg-sky

  return {
    plane,
    get distance() {
      return distance;
    },
    get lost() {
      return lost;
    },

    // Draw one canvas pixel per CSS pixel from now on (takes effect at the next
    // resize). Returns false when the canvas is already at that resolution.
    lowerQuality() {
      if (Math.min(window.devicePixelRatio || 1, pixelRatioCap) <= 1) return false;
      pixelRatioCap = 1;
      return true;
    },

    // Size in CSS pixels. Frames the picture like `object-fit: cover`.
    resize(width, height) {
      if (lost || width === 0 || height === 0) return;
      const ratio = Math.min(window.devicePixelRatio || 1, pixelRatioCap);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      aspect = width / height;
      const visibleHeight = Math.min(plane[1], plane[0] / aspect);
      distance = visibleHeight / (2 * Math.tan(fovY / 2));
      gl.uniform3f(uniforms.uOrigin, 0, 0, distance);
    },

    // camera: { eye, target } in world units. move: 0..1 along the camera path.
    render(camera, move) {
      if (lost) return;
      const projection = perspective(fovY, aspect, distance * 0.004, distance * 2.5);
      gl.uniformMatrix4fv(uniforms.uViewProjection, false, multiply(projection, lookAt(camera.eye, camera.target)));
      gl.uniform1f(uniforms.uMove, move);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, imageTexture);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, depthTexture);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.bindVertexArray(grid.vao);
      gl.drawElements(gl.TRIANGLES, grid.count, gl.UNSIGNED_INT, 0);
    },

    dispose() {
      canvas.removeEventListener('webglcontextlost', onLost);
      if (lost) return;
      gl.deleteTexture(imageTexture);
      gl.deleteTexture(depthTexture);
      gl.deleteBuffer(grid.uvBuffer);
      gl.deleteBuffer(grid.indexBuffer);
      gl.deleteVertexArray(grid.vao);
      gl.deleteProgram(program);
    },
  };
}
