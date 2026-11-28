package com.cinewatch.controllers;

import com.cinewatch.model.*;
import com.cinewatch.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/votacoes")
@CrossOrigin(origins = "*")
public class VotacaoController {
    @Autowired private VotacaoRepository votacaoRepository;
    @Autowired private OpcaoVotacaoRepository opcaoVotacaoRepository;
    @Autowired private VotoRepository votoRepository;
    @Autowired private UsuarioRepository usuarioRepository;
    @Autowired private GrupoRepository grupoRepository;

    @PostMapping
    public ResponseEntity<Votacao> iniciarVotacao(@RequestBody Votacao votacao) {
        if (votacao.getGrupo() == null || votacao.getGrupo().getId() == null
                || votacao.getTitulo() == null || votacao.getTitulo().isBlank()
                || votacao.getTitulo().trim().length() > 150) {
            return ResponseEntity.badRequest().build();
        }
        Grupo grupo = grupoRepository.findById(votacao.getGrupo().getId()).orElse(null);
        if (grupo == null) return ResponseEntity.notFound().build();
        Votacao nova = new Votacao();
        nova.setGrupo(grupo);
        nova.setTitulo(votacao.getTitulo().trim());
        nova.setStatus("aberta");
        return ResponseEntity.status(HttpStatus.CREATED).body(votacaoRepository.save(nova));
    }

    @GetMapping("/grupo/{grupoId}")
    public ResponseEntity<List<Votacao>> listarVotacoesDoGrupo(@PathVariable Long grupoId) {
        return ResponseEntity.ok(votacaoRepository.findByGrupoId(grupoId));
    }


    @GetMapping("/{votacaoId}/opcoes")
    public ResponseEntity<List<Map<String, Object>>> listarOpcoes(@PathVariable Long votacaoId) {
        if (!votacaoRepository.existsById(votacaoId)) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(opcaoVotacaoRepository.findByVotacaoId(votacaoId).stream()
                .map(o -> Map.<String, Object>of("id", o.getId(), "imdbId", o.getImdbId()))
                .toList());
    }

    @GetMapping("/{votacaoId}/votos")
    public ResponseEntity<List<Map<String, Long>>> listarVotos(@PathVariable Long votacaoId) {
        if (!votacaoRepository.existsById(votacaoId)) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(votoRepository.findByVotacaoId(votacaoId).stream()
                .map(v -> Map.of("opcaoId", v.getOpcao().getId(), "usuarioId", v.getUsuario().getId()))
                .toList());
    }

    @PostMapping("/{votacaoId}/opcoes/{imdbId}")
    public ResponseEntity<OpcaoVotacao> adicionarOpcaoFilme(@PathVariable Long votacaoId, @PathVariable String imdbId) {
        if (!imdbId.matches("tt[0-9]{1,18}")) return ResponseEntity.badRequest().build();
        Votacao votacao = votacaoRepository.findById(votacaoId).orElse(null);
        if (votacao == null) return ResponseEntity.notFound().build();
        if (!"aberta".equals(votacao.getStatus()) || opcaoVotacaoRepository.existsByVotacaoIdAndImdbId(votacaoId, imdbId)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }
        OpcaoVotacao opcao = new OpcaoVotacao();
        opcao.setVotacao(votacao);
        opcao.setImdbId(imdbId);
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(opcaoVotacaoRepository.saveAndFlush(opcao));
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }
    }

    @PostMapping("/{votacaoId}/votar/{opcaoId}/usuario/{usuarioId}")
    public ResponseEntity<Voto> registrarVoto(@PathVariable Long votacaoId, @PathVariable Long opcaoId, @PathVariable Long usuarioId) {
        Votacao votacao = votacaoRepository.findById(votacaoId).orElse(null);
        OpcaoVotacao opcao = opcaoVotacaoRepository.findById(opcaoId).orElse(null);
        Usuario usuario = usuarioRepository.findById(usuarioId).orElse(null);
        if (votacao == null || opcao == null || usuario == null) return ResponseEntity.notFound().build();
        if (!votacaoId.equals(opcao.getVotacao().getId())) return ResponseEntity.badRequest().build();
        // A identidade ainda vem da URL: isto nao substitui autenticacao.
        boolean membro = grupoRepository.findByMembrosId(usuarioId).stream()
                .anyMatch(g -> g.getId().equals(votacao.getGrupo().getId()));
        if (!membro) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        if (!"aberta".equals(votacao.getStatus()) || votoRepository.existsByVotacaoIdAndUsuarioId(votacaoId, usuarioId)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }
        Voto voto = new Voto();
        voto.setVotacao(votacao);
        voto.setOpcao(opcao);
        voto.setUsuario(usuario);
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(votoRepository.saveAndFlush(voto));
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }
    }
}
