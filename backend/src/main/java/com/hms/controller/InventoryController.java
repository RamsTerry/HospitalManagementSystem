package com.hms.controller;

import com.hms.model.InventoryItem;
import com.hms.repository.InventoryItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/inventory")
@RequiredArgsConstructor
public class InventoryController extends CrudController<InventoryItem> {
    private final InventoryItemRepository items;

    @Override protected JpaRepository<InventoryItem, Long> repository() { return items; }
}
