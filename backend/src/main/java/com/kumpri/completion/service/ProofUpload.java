package com.kumpri.completion.service;

import java.io.IOException;
import java.io.UncheckedIOException;

import com.kumpri.shared.exception.BusinessException;
import com.kumpri.shared.exception.ErrorCode;
import com.kumpri.shared.storage.ImageType;

import org.springframework.web.multipart.MultipartFile;

/** Imagem recebida e já validada pelo conteúdo (bytes iniciais), não pelo nome ou Content-Type. */
record ProofUpload(byte[] bytes, ImageType type) {

    /** Devolve {@code null} quando nenhum arquivo foi enviado. */
    static ProofUpload from(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return null;
        }
        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException e) {
            throw new UncheckedIOException("Falha ao ler o arquivo enviado", e);
        }
        ImageType type = ImageType.detect(bytes).orElseThrow(() -> new BusinessException(ErrorCode.INVALID_IMAGE));
        return new ProofUpload(bytes, type);
    }
}
