package com.cinewatch.controllers;

import com.cinewatch.model.Watchlist;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.cinewatch.repositories.WatchlistRepository;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/watchlist")
@CrossOrigin(origins = "*")
public class WatchlistController {

    @Autowired
    private WatchlistRepository watchlistRepository;

    @PostMapping
    public ResponseEntity<Watchlist> adicionarFilme(@RequestBody Watchlist watchlist) {
        return ResponseEntity.status(HttpStatus.CREATED).body(watchlistRepository.save(watchlist));
    }

    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<Watchlist>> listarFilmesDoUsuario(@PathVariable Long usuarioId) {
        // Lógica para buscar todos os filmes pelo ID do utilizador
        return ResponseEntity.ok(watchlistRepository.findByUsuarioId(usuarioId));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Watchlist> atualizarStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return watchlistRepository.findById(id).map(filme -> {
            filme.setStatus(body.get("status"));
            return ResponseEntity.ok(watchlistRepository.save(filme));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> removerFilme(@PathVariable Long id) {
        // Lógica para apagar o registro
        if(watchlistRepository.existsById(id)){
            watchlistRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}