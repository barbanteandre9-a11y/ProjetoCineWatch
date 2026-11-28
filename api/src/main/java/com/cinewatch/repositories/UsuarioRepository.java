package com.cinewatch.repositories;

import com.cinewatch.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Usuario findByEmailAndSenha(String email, String senha);
    boolean existsByEmailIgnoreCase(String email);
}
