package com.cinewatch.controllers;

import com.cinewatch.model.OpcaoVotacao;
import com.cinewatch.model.Votacao;
import com.cinewatch.model.Voto;
import com.cinewatch.repositories.OpcaoVotacaoRepository;
import com.cinewatch.repositories.UsuarioRepository;
import com.cinewatch.repositories.VotacaoRepository;
import com.cinewatch.repositories.VotoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/votacoes")
@CrossOrigin(origins = "*")
public class VotacaoController {

    @Autowired
    private VotacaoRepository votacaoRepository;

    @Autowired
    private OpcaoVotacaoRepository opcaoVotacaoRepository;

    @Autowired
    private VotoRepository votoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @PostMapping
    public ResponseEntity<Votacao> iniciarVotacao(@RequestBody Votacao votacao) {
        return ResponseEntity.status(HttpStatus.CREATED).body(votacaoRepository.save(votacao));
    }

    @GetMapping("/grupo/{grupoId}")
    public ResponseEntity<List<Votacao>> listarVotacoesDoGrupo(@PathVariable Long grupoId) {
        return ResponseEntity.ok(votacaoRepository.findByGrupoId(grupoId));
    }

    @PostMapping("/{votacaoId}/opcoes/{imdbId}")
    public ResponseEntity<OpcaoVotacao> adicionarOpcaoFilme(@PathVariable Long votacaoId, @PathVariable String imdbId) {
        return votacaoRepository.findById(votacaoId).map(votacao -> {
            OpcaoVotacao opcao = new OpcaoVotacao();
            opcao.setVotacao(votacao);
            opcao.setImdbId(imdbId);
            return ResponseEntity.status(HttpStatus.CREATED).body(opcaoVotacaoRepository.save(opcao));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{votacaoId}/votar/{opcaoId}/usuario/{usuarioId}")
    public ResponseEntity<Voto> registrarVoto(@PathVariable Long votacaoId, @PathVariable Long opcaoId, @PathVariable Long usuarioId) {
        return votacaoRepository.findById(votacaoId).map(votacao -> {
            return opcaoVotacaoRepository.findById(opcaoId).map(opcao -> {
                return usuarioRepository.findById(usuarioId).map(usuario -> {
                    Voto voto = new Voto();
                    voto.setVotacao(votacao);
                    voto.setOpcao(opcao);
                    voto.setUsuario(usuario);
                    return ResponseEntity.status(HttpStatus.CREATED).body(votoRepository.save(voto));
                }).orElse(ResponseEntity.notFound().build());
            }).orElse(ResponseEntity.notFound().build());
        }).orElse(ResponseEntity.notFound().build());
    }
}