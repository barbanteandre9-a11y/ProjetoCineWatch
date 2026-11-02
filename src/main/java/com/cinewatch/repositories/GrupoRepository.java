package com.cinewatch.repositories;

import com.cinewatch.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GrupoRepository extends JpaRepository<Grupo, Long> {
    List<Grupo> findByMembrosId(Long usuarioId);
}
