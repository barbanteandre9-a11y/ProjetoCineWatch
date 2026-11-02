package com.cinewatch.repositories;

import com.cinewatch.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface VotacaoRepository extends JpaRepository<Votacao, Long> {
    List<Votacao> findByGrupoId(Long grupoId);
}
