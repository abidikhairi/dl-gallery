package com.dlgallery.service;

import com.dlgallery.dto.TagRequest;
import com.dlgallery.dto.TagResponse;
import com.dlgallery.exception.ResourceNotFoundException;
import com.dlgallery.model.Tag;
import com.dlgallery.repository.TagRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TagService {

    private final TagRepository tagRepository;

    public TagService(TagRepository tagRepository) {
        this.tagRepository = tagRepository;
    }

    public List<TagResponse> findAll() {
        return tagRepository.findAll().stream()
            .map(t -> new TagResponse(t.getId(), t.getName(), t.getColor()))
            .toList();
    }

    @Transactional
    public TagResponse create(TagRequest request) {
        Tag tag = new Tag(request.name(), request.color());
        tag = tagRepository.save(tag);
        return new TagResponse(tag.getId(), tag.getName(), tag.getColor());
    }

    @Transactional
    public TagResponse update(Long id, TagRequest request) {
        Tag tag = tagRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Tag not found"));
        tag.setName(request.name());
        tag.setColor(request.color());
        tag = tagRepository.save(tag);
        return new TagResponse(tag.getId(), tag.getName(), tag.getColor());
    }

    @Transactional
    public void delete(Long id) {
        if (!tagRepository.existsById(id)) {
            throw new ResourceNotFoundException("Tag not found");
        }
        tagRepository.deleteById(id);
    }
}
