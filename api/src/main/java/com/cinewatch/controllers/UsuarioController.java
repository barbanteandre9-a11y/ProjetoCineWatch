package com.cinewatch.controllers;

import com.cinewatch.model.Usuario;
import com.cinewatch.repositories.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.dao.DataIntegrityViolationException;


@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "*")
public class UsuarioController {

   @Autowired
    private UsuarioRepository usuarioRepository;

    @PostMapping
    public ResponseEntity<Usuario> criarUsuario(
            @RequestBody Usuario usuario) {

        if (usuario.getNome() == null
                || usuario.getNome().isBlank()
                || usuario.getEmail() == null
                || usuario.getEmail().isBlank()
                || usuario.getSenha() == null
                || usuario.getSenha().length() < 8) {

            return ResponseEntity.badRequest().build();
        }

        usuario.setNome(usuario.getNome().trim());

        usuario.setEmail(
                usuario.getEmail().trim().toLowerCase(
                        java.util.Locale.ROOT
                )
        );

        if (usuarioRepository.existsByEmailIgnoreCase(
                usuario.getEmail())) {

            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .build();
        }

        usuario.setId(null);

        try {
            Usuario salvo = usuarioRepository.save(usuario);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(salvo);

        } catch (DataIntegrityViolationException e) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .build();
        }
    }

    @PostMapping ("/login")
    public ResponseEntity<Usuario> buscarUsuario(@RequestBody Usuario usuario) {
        Usuario usuarioEncontrado = usuarioRepository.findByEmailAndSenha(usuario.getEmail(), usuario.getSenha());
        if (usuarioEncontrado != null) {
            return ResponseEntity.ok(usuarioEncontrado);
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    }


    @GetMapping("/{id}")
    public ResponseEntity<Usuario> buscarUsuario(@PathVariable Long id) {
        return usuarioRepository.findById(id)
        .map(ResponseEntity::ok)
        .orElse(ResponseEntity.notFound().build());

    }
}
