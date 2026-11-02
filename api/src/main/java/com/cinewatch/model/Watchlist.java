package com.cinewatch.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@Entity
@Table(name = "watchlist")
public class Watchlist {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Relação Muitos-para-Um: Muitos filmes na watchlist pertencem a Um usuário
    @ManyToOne
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @Column(name = "imdb_id", nullable = false, length = 20)
    private String imdbId;

    @Column(nullable = false, length = 20)
    private String status = "pendente"; // pendente ou visto

    @Column(name = "adicionado_em", updatable = false)
    private LocalDateTime adicionadoEm = LocalDateTime.now();
}
