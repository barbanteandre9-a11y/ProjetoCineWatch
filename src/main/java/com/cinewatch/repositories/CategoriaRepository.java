package com.cinewatch.repositories;

import com.cinewatch.model.Categoria;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public interface CategoriaRepository extends JpaRepository<Categoria, Long> {

    // Busca todas as categorias atreladas a um filme específico
    @Query(value = "SELECT c.* FROM categorias c INNER JOIN filme_categoria fc ON c.id = fc.categoria_id WHERE fc.imdb_id = :imdbId", nativeQuery = true)
    List<Categoria> findCategoriasByImdbId(String imdbId);

    // Insere o vínculo na tabela intermediária
    @Modifying
    @Transactional
    @Query(value = "INSERT INTO filme_categoria (imdb_id, categoria_id) VALUES (:imdbId, :categoriaId)", nativeQuery = true)
    void vincularFilmeCategoria(String imdbId, Long categoriaId);
}