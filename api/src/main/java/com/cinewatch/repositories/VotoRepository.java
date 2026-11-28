package com.cinewatch.repositories;

import com.cinewatch.model.Voto;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface VotoRepository extends JpaRepository<Voto, Long> {
    List<Voto> findByVotacaoId(Long votacaoId);
    boolean existsByVotacaoIdAndUsuarioId(Long votacaoId, Long usuarioId);
}
