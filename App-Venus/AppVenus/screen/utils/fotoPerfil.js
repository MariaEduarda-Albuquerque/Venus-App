
import api from "../../api/api";
import { Platform } from "react-native";

const BASE_URL = (api.defaults.baseURL || "").replace(/\/api\/?$/, "");

export function urlFoto(caminho) {
  if (typeof caminho !== "string" || !caminho.trim()) return null;
  const valor = caminho.trim();

  if (/^(data:image\/|blob:)/i.test(valor)) return valor;

  if (/^https?:\/\//i.test(valor)) {
    try {
      const url = new URL(valor);
      if (["localhost", "127.0.0.1", "0.0.0.0"].includes(url.hostname)) {
        const caminhoUrl = url.pathname.replace(/^\/api(?=\/)/i, "");
        return `${BASE_URL}${caminhoUrl}${url.search}`;
      }
    } catch {
      return null;
    }
    return valor.replace(/\/api(?=\/storage\/)/i, "");
  }

  const caminhoLimpo = valor
    .replace(/^\/+/, "")
    .replace(/^api\/(?=storage\/)/i, "")
    .replace(/^storage\/app\/public\//i, "")
    .replace(/^public\/(?:storage\/)?/i, "");
  if (caminhoLimpo.startsWith("storage/")) return `${BASE_URL}/${caminhoLimpo}`;
  return `${BASE_URL}/storage/${caminhoLimpo}`;
}

export async function enviarFotoPerfil(id, uri, authToken) {
  const mimeData = /^data:(image\/(?:jpeg|png|webp));base64,/i.exec(uri)?.[1]?.toLowerCase();
  const extensaoArquivo = /\.(jpe?g|png|webp)$/i.exec(uri.split(/[?#]/)[0])?.[1]?.toLowerCase();
  const mimeExtensao = mimeData?.split("/")[1];
  const extensao = mimeExtensao === "jpeg"
    ? "jpg"
    : mimeExtensao || extensaoArquivo || "jpg";
  const tipo = mimeData || (
    extensao === "png" ? "image/png" :
      extensao === "webp" ? "image/webp" : "image/jpeg"
  );

  const formData = new FormData();
  const nomeArquivo = `perfil-${Date.now()}.${extensao}`;

  if (Platform.OS === "web") {
    const imageResponse = await fetch(uri);
    if (!imageResponse.ok) {
      throw new Error("Não foi possível ler a imagem selecionada.");
    }
    formData.append("foto", await imageResponse.blob(), nomeArquivo);
  } else {
    formData.append("foto", {
      uri,
      name: nomeArquivo,
      type: tipo,
    });
  }

  const response = await api.post(
    `/usuario/${id}/foto`,
    formData,
    {
      authToken,
      headers: {
        Accept: "application/json",
        "Content-Type": null,
      },
    }
  );

  const fotoPerfil =
    response.data.fotoPerfilUsuario ||
    response.data.usuario?.fotoPerfilUsuario ||
    response.data.foto ||
    response.data.url ||
    response.data.path;

  if (typeof fotoPerfil === "string" && fotoPerfil.trim()) return fotoPerfil;

  const usuarioResponse = await api.get(`/usuario/${id}`, { authToken });
  const usuario = usuarioResponse.data?.usuario || usuarioResponse.data;
  const fotoAtualizada = usuario?.fotoPerfilUsuario;
  if (typeof fotoAtualizada === "string" && fotoAtualizada.trim()) return fotoAtualizada;

  throw new Error("A API não retornou o caminho da foto salva.");
}
