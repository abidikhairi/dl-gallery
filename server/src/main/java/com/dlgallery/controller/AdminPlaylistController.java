package com.dlgallery.controller;

import com.dlgallery.dto.PlaylistRequest;
import com.dlgallery.dto.PlaylistResponse;
import com.dlgallery.service.PlaylistService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/playlists")
public class AdminPlaylistController {

    private final PlaylistService playlistService;

    public AdminPlaylistController(PlaylistService playlistService) {
        this.playlistService = playlistService;
    }

    @GetMapping
    public ResponseEntity<Page<PlaylistResponse>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(playlistService.findAll(
            PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"))));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PlaylistResponse> get(@PathVariable Long id) {
        return ResponseEntity.ok(playlistService.findById(id));
    }

    @PostMapping
    public ResponseEntity<PlaylistResponse> create(@Valid @RequestBody PlaylistRequest request) {
        return ResponseEntity.ok(playlistService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PlaylistResponse> update(@PathVariable Long id, @Valid @RequestBody PlaylistRequest request) {
        return ResponseEntity.ok(playlistService.update(id, request));
    }

    @PatchMapping("/{id}/publish")
    public ResponseEntity<PlaylistResponse> publish(@PathVariable Long id) {
        return ResponseEntity.ok(playlistService.publish(id));
    }

    @PatchMapping("/{id}/unpublish")
    public ResponseEntity<PlaylistResponse> unpublish(@PathVariable Long id) {
        return ResponseEntity.ok(playlistService.unpublish(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        playlistService.delete(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/summaries")
    public ResponseEntity<Void> addSummary(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Long summaryId = ((Number) body.get("summaryId")).longValue();
        int sortOrder = ((Number) body.get("sortOrder")).intValue();
        playlistService.addSummary(id, summaryId, sortOrder);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}/summaries/{summaryId}")
    public ResponseEntity<Void> removeSummary(@PathVariable Long id, @PathVariable Long summaryId) {
        playlistService.removeSummary(id, summaryId);
        return ResponseEntity.ok().build();
    }

    @SuppressWarnings("unchecked")
    @PutMapping("/{id}/summaries/reorder")
    public ResponseEntity<Void> reorder(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        List<Number> ids = (List<Number>) body.get("summaryIds");
        playlistService.reorderSummaries(id, ids.stream().map(Number::longValue).toList());
        return ResponseEntity.ok().build();
    }
}
