package com.cinewatch.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.persistence.*;

@Data
@NoArgsConstructor
@Entity
@Table(name = "opcoes_votacao")
public class OpcaoVotacao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "votacao_id", nullable = false)
    private Votacao votacao;

    @Column(name = "imdb_id", nullable = false, length = 20)
    private String imdbId;

    @ManyToOne
    @JoinColumn(name = "sugerido_por")
    private Usuario sugeridoPor;
}