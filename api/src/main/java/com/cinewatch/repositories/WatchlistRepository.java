package com.cinewatch.repositories;

import com.cinewatch.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface WatchlistRepository extends JpaRepository<Watchlist, Long> {
    // O Spring cria a query SQL automaticamente só pelo nome do método
    List<Watchlist> findByUsuarioId(Long usuarioId);
}