package br.com.cinewatch;

import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/api/movies")
@CrossOrigin(origins = "*")
public class MovieController {
    private final Map<String, Movie> movies = new ConcurrentHashMap<>();

    public MovieController() {
        movies.put("tt0145487", new Movie("tt0145487", "Homem-Aranha", 2002, 121, 7.4,
                "Sam Raimi", "Tobey Maguire, Kirsten Dunst, Willem Dafoe",
                "Um estudante tímido é picado por uma aranha geneticamente modificada e passa a ter poderes extraordinários.", false));
        movies.put("tt10872600", new Movie("tt10872600", "Homem-Aranha: Sem Volta Para Casa", 2021, 148, 8.2,
                "Jon Watts", "Tom Holland, Zendaya, Benedict Cumberbatch",
                "Peter Parker pede ajuda ao Doutor Estranho e abre o multiverso.", true));
    }

    @GetMapping
    public List<Movie> list() {
        return List.copyOf(movies.values());
    }

    @PostMapping
    public Movie add(@RequestBody Movie movie) {
        if (movie.getId() == null || movie.getId().isBlank()) {
            throw new IllegalArgumentException("O campo id é obrigatório.");
        }
        movies.put(movie.getId(), movie);
        return movie;
    }

    @PatchMapping("/{id}/seen")
    public Movie markSeen(@PathVariable String id, @RequestParam boolean seen) {
        Movie movie = movies.get(id);
        if (movie == null) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.NOT_FOUND, "Filme não encontrado");
        }
        movie.setSeen(seen);
        return movie;
    }

    @DeleteMapping("/{id}")
    public void remove(@PathVariable String id) {
        movies.remove(id);
    }
}
