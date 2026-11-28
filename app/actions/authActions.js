
"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function cadastrarUsuario(formData) {
  const nome = formData.get("nome");
  const email = formData.get("email");
  const senha = formData.get("senha");
  const confirmarSenha = formData.get("confirmarSenha");

  if (
    typeof nome !== "string" ||
    typeof email !== "string" ||
    typeof senha !== "string" ||
    typeof confirmarSenha !== "string"
  ) {
    return {
      success: false,
      message: "Dados inválidos.",
    };
  }

  const nomeLimpo = nome.trim();
  const emailLimpo = email.trim().toLowerCase();

  if (!nomeLimpo || !emailLimpo || !senha || !confirmarSenha) {
    return {
      success: false,
      message: "Preencha todos os campos.",
    };
  }

  if (nomeLimpo.length > 100) {
    return {
      success: false,
      message: "O nome deve ter no máximo 100 caracteres.",
    };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo)) {
    return {
      success: false,
      message: "Informe um e-mail válido.",
    };
  }

  if (senha.length < 8) {
    return {
      success: false,
      message: "A senha deve ter pelo menos 8 caracteres.",
    };
  }

  if (senha !== confirmarSenha) {
    return {
      success: false,
      message: "As senhas não coincidem.",
    };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email: emailLimpo,
    password: senha,
    options: {
      data: {
        nome: nomeLimpo,
      },
    },
  });

  if (error) {
    console.error("Erro no cadastro:", error.message, error.status, error.code);

    return {
      success: false,
      message: "Não foi possível realizar o cadastro. Verifique os dados e tente novamente.",
    };
  }

  return {
    success: true,
    message: "Cadastro realizado! Verifique seu e-mail caso seja necessária a confirmação da conta.",
  };
}

export async function autenticarUsuario(formData) {
  const email = formData.get("email");
  const senha = formData.get("senha");

  if (
    typeof email !== "string" ||
    typeof senha !== "string" ||
    !email.trim() ||
    !senha
  ) {
    return {
      success: false,
      message: "Preencha o e-mail e a senha.",
    };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password: senha,
  });

  if (error) {
    return {
      success: false,
      message: "E-mail ou senha incorretos. Verifique seus dados e tente novamente.",
    };
  }

  redirect("/inicio");
}

export async function sairDaConta() {
  const supabase = await createClient();

  await supabase.auth.signOut();

  redirect("/login");
}

export async function cadastrarProjeto(formData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const nome = formData.get("nome");
  const categoria = formData.get("categoria");
  const status = formData.get("status");
  const dataInicio = formData.get("data_inicio");
  const observacoes = formData.get("observacoes");
  const foto = formData.get("foto");

  if (
    typeof nome !== "string" ||
    typeof categoria !== "string" ||
    typeof status !== "string" ||
    typeof dataInicio !== "string" ||
    typeof observacoes !== "string"
  ) {
    return {
      success: false,
      message: "Dados inválidos.",
    };
  }

  const nomeLimpo = nome.trim();
  const categoriaLimpa = categoria.trim();
  const observacoesLimpas = observacoes.trim();

  if (!nomeLimpo || !categoriaLimpa) {
    return {
      success: false,
      message: "Preencha o nome e a categoria do projeto.",
    };
  }

  if (nomeLimpo.length > 100 || categoriaLimpa.length > 50) {
    return {
      success: false,
      message: "Verifique o tamanho dos campos informados.",
    };
  }

  if (observacoesLimpas.length > 1000) {
    return {
      success: false,
      message: "As observações devem ter no máximo 1000 caracteres.",
    };
  }

  const statusPermitidos = [
    "nao_iniciado",
    "em_andamento",
    "concluido",
  ];

  if (!statusPermitidos.includes(status)) {
    return {
      success: false,
      message: "Selecione um status válido.",
    };
  }

  if (
    dataInicio &&
    (!/^\d{4}-\d{2}-\d{2}$/.test(dataInicio) ||
      Number.isNaN(Date.parse(`${dataInicio}T00:00:00`)))
  ) {
    return {
      success: false,
      message: "Informe uma data de início válida.",
    };
  }

  let caminhoFoto = null;

  if (foto !== null && !(foto instanceof File)) {
    return {
      success: false,
      message: "Arquivo de foto inválido.",
    };
  }

  if (foto instanceof File && foto.size > 0) {
    const tiposPermitidos = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    };

    if (!tiposPermitidos[foto.type]) {
      return {
        success: false,
        message: "Envie uma foto JPG, PNG ou WebP.",
      };
    }

    if (foto.size > 5 * 1024 * 1024) {
      return {
        success: false,
        message: "A foto deve ter no máximo 5 MB.",
      };
    }

    caminhoFoto = `${user.id}/${crypto.randomUUID()}.${tiposPermitidos[foto.type]}`;

    const { error: erroUpload } = await supabase.storage
      .from("fotos-projetos")
      .upload(caminhoFoto, foto, {
        contentType: foto.type,
        upsert: false,
      });

    if (erroUpload) {
      console.error("Erro ao enviar foto:", erroUpload.message);

      return {
        success: false,
        message: "Não foi possível enviar a foto. Tente novamente.",
      };
    }
  }

  const { error } = await supabase.from("projetos").insert({
    usuario_id: user.id,
    nome: nomeLimpo,
    categoria: categoriaLimpa,
    status,
    data_inicio: dataInicio || null,
    observacoes: observacoesLimpas || null,
    foto_url: caminhoFoto,
  });

  if (error) {
    console.error("Erro ao cadastrar projeto:", error.message);

    if (caminhoFoto) {
      const { error: erroRemocao } = await supabase.storage
        .from("fotos-projetos")
        .remove([caminhoFoto]);

      if (erroRemocao) {
        console.error("Erro ao remover foto:", erroRemocao.message);
      }
    }

    return {
      success: false,
      message: "Não foi possível cadastrar o projeto. Tente novamente.",
    };
  }

  revalidatePath("/inicio/projetos");
  revalidatePath("/inicio");

  return {
    success: true,
    message: "Projeto cadastrado com sucesso!",
  };
}
