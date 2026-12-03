/* Álgebra linear: matrizes 4x4 em Float32Array, ordem column-major (como o WebGL espera). */

export const mat4 = {
  identity() {
    return new Float32Array([1,0,0,0,  0,1,0,0,  0,0,1,0,  0,0,0,1]);
  },

  /** Produto a · b (aplica b primeiro, depois a). */
  multiply(a, b) {
    const out = new Float32Array(16);
    for (let col = 0; col < 4; col++) {
      for (let row = 0; row < 4; row++) {
        let sum = 0;
        for (let k = 0; k < 4; k++) sum += a[k * 4 + row] * b[col * 4 + k];
        out[col * 4 + row] = sum;
      }
    }
    return out;
  },

  /** multiplyAll(T, R, S) = T · R · S */
  multiplyAll(...matrices) {
    return matrices.reduce((acc, m) => mat4.multiply(acc, m));
  },

  translate(x, y, z) {
    const m = mat4.identity();
    m[12] = x; m[13] = y; m[14] = z;
    return m;
  },

  scale(x, y, z) {
    const m = mat4.identity();
    m[0] = x; m[5] = y; m[10] = z;
    return m;
  },

  rotateY(angle) {
    const m = mat4.identity(), c = Math.cos(angle), s = Math.sin(angle);
    m[0] = c;  m[2] = -s;
    m[8] = s;  m[10] = c;
    return m;
  },

  rotateX(angle) {
    const m = mat4.identity(), c = Math.cos(angle), s = Math.sin(angle);
    m[5] = c;  m[6] = s;
    m[9] = -s; m[10] = c;
    return m;
  },

  /** Projeção perspectiva (fov vertical em radianos). */
  perspective(fov, aspect, near, far) {
    const f = 1 / Math.tan(fov / 2);
    const m = new Float32Array(16);
    m[0]  = f / aspect;
    m[5]  = f;
    m[10] = (far + near) / (near - far);
    m[11] = -1;
    m[14] = (2 * far * near) / (near - far);
    return m;
  },
};
