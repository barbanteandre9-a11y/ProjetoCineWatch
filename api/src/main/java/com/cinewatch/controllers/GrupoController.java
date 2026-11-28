package com.cinewatch.controllers;

import com.cinewatch.model.Grupo;
import com.cinewatch.model.Usuario;
import com.cinewatch.repositories.GrupoRepository;
import com.cinewatch.repositories.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/grupos")
@CrossOrigin(origins = "*")
public class GrupoController {
    @Autowired private GrupoRepository grupoRepository;
    @Autowired private UsuarioRepository usuarioRepository;

    @PostMapping
    public ResponseEntity<Grupo> criarGrupo(@RequestBody Grupo grupo) {
        if (grupo.getCriadoPor() == null || grupo.getCriadoPor().getId() == null
                || grupo.getNome() == null || grupo.getNome().isBlank()
                || grupo.getNome().trim().length() > 100) return ResponseEntity.badRequest().build();
        Usuario criador = usuarioRepository.findById(grupo.getCriadoPor().getId()).orElse(null);
        if (criador == null) return ResponseEntity.badRequest().build();
        Grupo novo = new Grupo();
        novo.setNome(grupo.getNome().trim());
        novo.setCriadoPor(criador);
        novo.setMembros(new ArrayList<>(List.of(criador)));
        return ResponseEntity.status(HttpStatus.CREATED).body(grupoRepository.save(novo));
    }

    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<Grupo>> listarGruposDoUsuario(@PathVariable Long usuarioId) {
        return ResponseEntity.ok(grupoRepository.findByMembrosId(usuarioId));
    }

    @PostMapping("/{grupoId}/membros/{usuarioId}")
    public ResponseEntity<Grupo> adicionarMembro(@PathVariable Long grupoId, @PathVariable Long usuarioId) {
        Grupo grupo = grupoRepository.findById(grupoId).orElse(null);
        Usuario usuario = usuarioRepository.findById(usuarioId).orElse(null);
        if (grupo == null || usuario == null) return ResponseEntity.notFound().build();
        if (grupoRepository.findByMembrosId(usuarioId).stream().anyMatch(g -> grupoId.equals(g.getId()))) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }
        grupo.getMembros().add(usuario);
        try {
            return ResponseEntity.ok(grupoRepository.saveAndFlush(grupo));
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }
    }
}
