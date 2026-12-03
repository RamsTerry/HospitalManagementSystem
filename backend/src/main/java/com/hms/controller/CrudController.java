package com.hms.controller;

import com.hms.exception.NotFoundException;
import jakarta.validation.Valid;
import org.springframework.beans.BeanUtils;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Shared list / get / create / update / delete endpoints for simple master-data modules. */
public abstract class CrudController<T> {

    protected abstract JpaRepository<T, Long> repository();

    /** Hook to resolve relations or tidy values before saving. */
    protected void prepare(T entity) {}

    /** Properties that must never be overwritten by an update. */
    protected String[] protectedProperties() { return new String[]{"id"}; }

    @GetMapping
    public List<T> list() { return repository().findAll(); }

    @GetMapping("/{id}")
    public T get(@PathVariable Long id) {
        return repository().findById(id).orElseThrow(() -> new NotFoundException("Record not found"));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public T create(@Valid @RequestBody T body) {
        prepare(body);
        return repository().save(body);
    }

    @PutMapping("/{id}")
    public T update(@PathVariable Long id, @Valid @RequestBody T body) {
        T current = get(id);
        BeanUtils.copyProperties(body, current, protectedProperties());
        prepare(current);
        return repository().save(current);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        get(id);
        repository().deleteById(id);
    }
}
