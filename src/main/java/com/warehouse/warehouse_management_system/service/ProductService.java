
package com.warehouse.warehouse_management_system.service;

import com.warehouse.warehouse_management_system.model.Product;
import com.warehouse.warehouse_management_system.model.Inventory;
import com.warehouse.warehouse_management_system.repository.ProductRepository;
import com.warehouse.warehouse_management_system.repository.InventoryRepository;
import com.warehouse.warehouse_management_system.repository.StockMovementRepository;

import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

/**
 * Service class responsible for managing product operations
 * in the Warehouse Management System.
 *
 * Provides business logic for creating, retrieving,
 * updating, and safely deleting products.
 *
 * Ensures SKU uniqueness, inventory consistency,
 * and protection of stock movement history.
 */
@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;
    private final StockMovementRepository stockMovementRepository;

    /**
     * Creates a ProductService with the required repositories.
     *
     * @param productRepository repository for product operations
     * @param inventoryRepository repository for inventory operations
     * @param stockMovementRepository repository for stock movement operations
     */
    public ProductService(
            ProductRepository productRepository,
            InventoryRepository inventoryRepository,
            StockMovementRepository stockMovementRepository) {

        this.productRepository = productRepository;
        this.inventoryRepository = inventoryRepository;
        this.stockMovementRepository = stockMovementRepository;
    }

    /**
     * Retrieves all products from the database.
     *
     * @return a list of all products
     */
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    /**
     * Saves a new product and automatically creates
     * an inventory record with an initial quantity of zero.
     *
     * Both operations are performed in a single transaction
     * to ensure data consistency.
     *
     * @param product the product to save
     * @return the saved product
     * @throws ResponseStatusException if the SKU already exists (409)
     */
    @Transactional
    public Product saveProduct(Product product) {

        if (productRepository.existsBySku(product.getSku())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Product with this SKU already exists"
            );
        }

        Product savedProduct = productRepository.save(product);

        Inventory inventory = new Inventory(savedProduct, 0);

        inventoryRepository.save(inventory);

        return savedProduct;
    }

    /**
     * Retrieves a specific product by its ID.
     *
     * @param id the ID of the product
     * @return the requested product
     * @throws ResponseStatusException if the product is not found (404)
     */
    public Product getProductById(Long id) {

        return productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found with id: " + id
                ));
    }

    /**
     * Updates an existing product with new information.
     *
     * Ensures that the updated SKU is not used by another
     * product and updates the low stock threshold.
     *
     * @param id the ID of the product to update
     * @param updatedProduct the new product information
     * @return the updated product
     * @throws ResponseStatusException if the product is not found (404),
     *         the threshold is invalid (400), or the SKU already exists (409)
     */
    @Transactional
    public Product updateProduct(Long id, Product updatedProduct) {

        Product existingProduct = getProductById(id);

        if (productRepository.existsBySkuAndIdNot(
                updatedProduct.getSku(), id)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Product with this SKU already exists"
            );
        }

        if (updatedProduct.getLowStockThreshold() == null
                || updatedProduct.getLowStockThreshold() < 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Low stock threshold must be zero or greater"
            );
        }

        existingProduct.setName(updatedProduct.getName());
        existingProduct.setSku(updatedProduct.getSku());
        existingProduct.setDescription(updatedProduct.getDescription());
        existingProduct.setPrice(updatedProduct.getPrice());

        existingProduct.setLowStockThreshold(
                updatedProduct.getLowStockThreshold()
        );

        return productRepository.save(existingProduct);
    }

    /**
     * Safely deletes a product and its associated inventory record.
     *
     * Products with available stock or existing stock movement
     * history cannot be deleted.
     *
     * All deletion operations are performed in a single
     * transaction to maintain database consistency.
     *
     * @param id the ID of the product to delete
     * @throws ResponseStatusException if the product is not found (404)
     *         or cannot be safely deleted (409)
     */
    @Transactional
    public void deleteProduct(Long id) {

        Product product = getProductById(id);

        Optional<Inventory> inventory =
                inventoryRepository.findByProductId(id);

        // Prevent deletion of products with available stock.
        if (inventory.isPresent()
                && inventory.get().getQuantity() > 0) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot delete a product with available stock"
            );
        }

        // Protect existing stock movement history.
        if (stockMovementRepository.existsByProductId(id)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot delete a product with stock movement history"
            );
        }

        // Delete the associated inventory record first.
        if (inventory.isPresent()) {
            inventoryRepository.delete(inventory.get());
            inventoryRepository.flush();
        }

        // Delete the product after removing its inventory record.
        productRepository.delete(product);
    }
}