package com.cinewatch.controllers;

import com.cinewatch.model.Categoria;
import com.cinewatch.repositories.CategoriaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categorias")
@CrossOrigin(origins = "*")
public class CategoriaController {

    @Autowired
    private CategoriaRepository categoriaRepository;

    @PostMapping
    public ResponseEntity<Categoria> criarCategoria(@RequestBody Categoria categoria) {
        return ResponseEntity.status(HttpStatus.CREATED).body(categoriaRepository.save(categoria));
    }

    @GetMapping
    public ResponseEntity<List<Categoria>> listarTodasCategorias() {
        return ResponseEntity.ok(categoriaRepository.findAll());
    }

    @PostMapping("/{categoriaId}/filmes/{imdbId}")
    public ResponseEntity<Void> vincularFilme(@PathVariable Long categoriaId, @PathVariable String imdbId) {
        if (categoriaRepository.existsById(categoriaId)) {
            categoriaRepository.vincularFilmeCategoria(imdbId, categoriaId);
            return ResponseEntity.status(HttpStatus.CREATED).build();
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/filme/{imdbId}")
    public ResponseEntity<List<Categoria>> listarCategoriasDoFilme(@PathVariable String imdbId) {
        return ResponseEntity.ok(categoriaRepository.findCategoriasByImdbId(imdbId));
    }

    @GetMapping("/{categoriaId}/filmes")
    public ResponseEntity<List<String>> listarFilmesDaCategoria(
            @PathVariable Long categoriaId) {

        if (!categoriaRepository.existsById(categoriaId)) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(
                categoriaRepository.findFilmesByCategoriaId(categoriaId)
        );
    }
}