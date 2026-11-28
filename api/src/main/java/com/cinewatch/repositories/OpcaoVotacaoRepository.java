package com.cinewatch.repositories;

import com.cinewatch.model.OpcaoVotacao;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OpcaoVotacaoRepository extends JpaRepository<OpcaoVotacao, Long> {
    List<OpcaoVotacao> findByVotacaoId(Long votacaoId);
    boolean existsByVotacaoIdAndImdbId(Long votacaoId, String imdbId);
}
