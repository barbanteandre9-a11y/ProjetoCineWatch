package com.cinewatch.repositories;

import com.cinewatch.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ComentarioRepository extends JpaRepository<Comentario, Long> {
    List<Comentario> findByImdbId(String imdbId);
}
