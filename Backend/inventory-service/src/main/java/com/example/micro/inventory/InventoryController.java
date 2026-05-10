package com.example.micro.inventory;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {

    private final InventoryRepository inventoryRepository;

    public InventoryController(InventoryRepository inventoryRepository) {
        this.inventoryRepository = inventoryRepository;
    }

    @GetMapping
    public List<Inventory> all() {
        return inventoryRepository.findAll();
    }

    @GetMapping("/{productId}")
    public Map<String, Object> stock(@PathVariable Long productId) {
        Inventory inventory;
        var existingInventory = inventoryRepository.findByProductId(productId);
        if (existingInventory.isPresent()) {
            inventory = existingInventory.get();
        } else {
            inventory = new Inventory();
            inventory.setProductId(productId);
            inventory.setQuantity(0);
        }
        return Map.of(
                "productId", inventory.getProductId(),
                "quantity", inventory.getQuantity(),
                "inStock", inventory.getQuantity() > 0
        );
    }

    @PostMapping
    public Inventory create(@RequestBody Inventory inventory) {
        return inventoryRepository.save(inventory);
    }
}
