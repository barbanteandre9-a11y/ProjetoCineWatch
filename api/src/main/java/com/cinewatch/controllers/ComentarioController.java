package com.cinewatch.controllers;

import com.cinewatch.model.Comentario;
import com.cinewatch.repositories.ComentarioRepository;
import com.cinewatch.repositories.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/comentarios")
@CrossOrigin(origins = "*")
public class ComentarioController {

    @Autowired
    private ComentarioRepository comentarioRepository;

    @PostMapping
    public ResponseEntity<Comentario> adicionarComentario(@RequestBody Comentario comentario) {

        return ResponseEntity.status(HttpStatus.CREATED).body(comentarioRepository.save(comentario));
    }

    @GetMapping("/filme/{imdbId}")
    public ResponseEntity<List<Comentario>> listarComentariosPorFilme(@PathVariable String imdbId) {
        // Retorna todos os comentários associados àquele ID do OMDb
        return ResponseEntity.ok(comentarioRepository.findByImdbId(imdbId));
    }
}
