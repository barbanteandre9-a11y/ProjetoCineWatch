package com.cinewatch.repositories;

import com.cinewatch.model.Categoria;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CategoriaRepository extends JpaRepository<Categoria, Long> {

    @Query(value = "SELECT c.* FROM categorias c INNER JOIN filme_categoria fc ON c.id = fc.categoria_id WHERE fc.imdb_id = :imdbId", nativeQuery = true)
    List<Categoria> findCategoriasByImdbId(String imdbId);

    @Modifying
    @Transactional
    @Query(value = """
    INSERT INTO filme_categoria (imdb_id, categoria_id)
    VALUES (:imdbId, :categoriaId)
    ON CONFLICT (imdb_id, categoria_id) DO NOTHING
    """, nativeQuery = true)
    void vincularFilmeCategoria(String imdbId, Long categoriaId);

    @Query(value = """
    SELECT imdb_id
    FROM filme_categoria
    WHERE categoria_id = :categoriaId
    """, nativeQuery = true)
    List<String> findFilmesByCategoriaId(
            @Param("categoriaId") Long categoriaId
    );
}