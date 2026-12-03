/* Shaders GLSL: iluminação de Phong calculada por fragmento. */
import { CONFIG } from "./config.js";

export const VERTEX_SHADER = `#version 300 es
in vec3 aPosition;
in vec3 aNormal;
in vec2 aUV;

uniform mat4 uModel;
uniform mat4 uViewProjection;
uniform vec2 uUVScale;

out vec3 vWorldPosition;
out vec3 vNormal;
out vec2 vUV;

void main() {
  vec4 world = uModel * vec4(aPosition, 1.0);
  vWorldPosition = world.xyz;
  vNormal = transpose(inverse(mat3(uModel))) * aNormal;   // correto mesmo com escala não uniforme
  vUV = aUV * uUVScale;
  gl_Position = uViewProjection * world;
}`;

export const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec3 vWorldPosition;
in vec3 vNormal;
in vec2 vUV;
out vec4 outColor;

uniform vec3  uLightPosition;
uniform vec3  uEyePosition;
uniform vec3  uColor;
uniform float uShininess;
uniform int   uMode;            // 0 = cor sólida, 1 = textura, 2 = emissivo (sem luz)
uniform sampler2D uTexture;

void main() {
  if (uMode == 2) { outColor = vec4(uColor, 1.0); return; }

  vec3 baseColor = (uMode == 1) ? texture(uTexture, vUV).rgb : uColor;

  vec3 N = normalize(vNormal);
  vec3 toLight = uLightPosition - vWorldPosition;
  vec3 L = normalize(toLight);
  vec3 V = normalize(uEyePosition - vWorldPosition);
  vec3 R = reflect(-L, N);

  float distance = length(toLight);
  float attenuation = 1.0 / (1.0 + 0.02 * distance + 0.002 * distance * distance);

  // Modelo de Phong: ambiente + difusa + especular
  float diffuse  = max(dot(N, L), 0.0);
  float specular = (diffuse > 0.0) ? pow(max(dot(R, V), 0.0), uShininess) : 0.0;

  vec3 color = baseColor * (0.2 + 1.9 * diffuse * attenuation)
             + vec3(1.0, 0.95, 0.8) * specular * attenuation * 0.9;

  // Névoa simples para dar profundidade
  float fog = clamp(length(uEyePosition - vWorldPosition) / ${CONFIG.fogDistance.toFixed(1)}, 0.0, 1.0);
  outColor = vec4(mix(color, vec3(${CONFIG.skyColor.join(", ")}), fog * fog), 1.0);
}`;
