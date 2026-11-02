package com.cinewatch.controllers;

import com.cinewatch.model.Grupo;
import com.cinewatch.model.Usuario;
import com.cinewatch.repositories.GrupoRepository;
import com.cinewatch.repositories.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/grupos")
@CrossOrigin(origins = "*")
public class GrupoController {

    @Autowired
    private GrupoRepository grupoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @PostMapping
    public ResponseEntity<Grupo> criarGrupo(@RequestBody Grupo grupo) {
        return usuarioRepository.findById(grupo.getCriadoPor().getId()).map(criador -> {
            grupo.setCriadoPor(criador);
            if (grupo.getMembros() == null) {
                grupo.setMembros(new ArrayList<>());
            }
            grupo.getMembros().add(criador);
            return ResponseEntity.status(HttpStatus.CREATED).body(grupoRepository.save(grupo));

        }).orElse(ResponseEntity.badRequest().build()); // Retorna erro 400 se o usuário não existir
    }

    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<Grupo>> listarGruposDoUsuario(@PathVariable Long usuarioId) {
        return ResponseEntity.ok(grupoRepository.findByMembrosId(usuarioId));
    }

    @PostMapping("/{grupoId}/membros/{usuarioId}")
    public ResponseEntity<Grupo> adicionarMembro(@PathVariable Long grupoId, @PathVariable Long usuarioId) {
        return grupoRepository.findById(grupoId).map(grupo -> {
            Usuario usuario = usuarioRepository.findById(usuarioId).orElseThrow();
            grupo.getMembros().add(usuario);
            return ResponseEntity.ok(grupoRepository.save(grupo));
        }).orElse(ResponseEntity.notFound().build());
    }
}
