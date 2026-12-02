
package com.warehouse.warehouse_management_system;

import com.warehouse.warehouse_management_system.model.Inventory;
import com.warehouse.warehouse_management_system.model.Product;
import com.warehouse.warehouse_management_system.repository.InventoryRepository;
import com.warehouse.warehouse_management_system.repository.ProductRepository;
import com.warehouse.warehouse_management_system.repository.StockMovementRepository;
import com.warehouse.warehouse_management_system.service.ProductService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.InOrder;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * Unit tests for the ProductService class.
 *
 * Verifies product creation, retrieval, updating, deletion,
 * SKU validation, automatic inventory creation,
 * and protection of stock movement history.
 *
 * Uses JUnit 5 and Mockito to test business logic
 * without connecting to a real database.
 */
public class ProductServiceTest {

    private ProductRepository repository;
    private InventoryRepository inventoryRepository;
    private StockMovementRepository stockMovementRepository;
    private ProductService service;

    /**
     * Initializes mocked repositories and the product service
     * before each test to ensure test isolation.
     */
    @BeforeEach
    void setUp() {

        repository = mock(ProductRepository.class);

        inventoryRepository = mock(InventoryRepository.class);

        stockMovementRepository =
                mock(StockMovementRepository.class);

        service = new ProductService(
                repository,
                inventoryRepository,
                stockMovementRepository
        );
    }

    /**
     * Creates a sample product for unit testing.
     *
     * @return a sample product
     */
    private Product createSampleProduct() {

        return new Product(
                "Laptop",
                "LAP-001",
                "Dell laptop",
                new BigDecimal("7999.99")
        );
    }

    /**
     * Tests that all products can be retrieved successfully.
     */
    @Test
    void shouldGetAllProducts() {

        Product product = createSampleProduct();

        when(repository.findAll())
                .thenReturn(List.of(product));

        List<Product> result = service.getAllProducts();

        assertEquals(1, result.size());
        assertSame(product, result.get(0));

        verify(repository).findAll();
    }

    /**
     * Tests that saving a new product automatically
     * creates an inventory record with zero quantity.
     */
    @Test
    void shouldSaveProduct() {

        Product product = createSampleProduct();

        when(repository.save(product))
                .thenReturn(product);

        Product result = service.saveProduct(product);

        assertEquals("Laptop", result.getName());

        verify(repository).save(product);

        ArgumentCaptor<Inventory> inventoryCaptor =
                ArgumentCaptor.forClass(Inventory.class);

        verify(inventoryRepository)
                .save(inventoryCaptor.capture());

        Inventory savedInventory = inventoryCaptor.getValue();

        assertSame(product, savedInventory.getProduct());
        assertEquals(0, savedInventory.getQuantity());
    }

    /**
     * Tests that saving a product with a duplicate SKU
     * throws HTTP 409 Conflict and does not create inventory.
     */
    @Test
    void shouldThrowExceptionWhenSkuAlreadyExists() {

        Product product = createSampleProduct();

        when(repository.existsBySku("LAP-001"))
                .thenReturn(true);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.saveProduct(product)
        );

        assertEquals(
                HttpStatus.CONFLICT,
                exception.getStatusCode()
        );

        assertEquals(
                "Product with this SKU already exists",
                exception.getReason()
        );

        verify(repository, never())
                .save(any(Product.class));

        verify(inventoryRepository, never())
                .save(any(Inventory.class));
    }

    /**
     * Tests that an existing product can be retrieved
     * successfully using its ID.
     */
    @Test
    void shouldGetProductById() {

        Product product = createSampleProduct();

        when(repository.findById(1L))
                .thenReturn(Optional.of(product));

        Product result = service.getProductById(1L);

        assertEquals("Laptop", result.getName());
        assertEquals("LAP-001", result.getSku());

        verify(repository).findById(1L);
    }

    /**
     * Tests that requesting a nonexistent product
     * throws HTTP 404 Not Found.
     */
    @Test
    void shouldThrowExceptionWhenProductNotFound() {

        when(repository.findById(999L))
                .thenReturn(Optional.empty());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.getProductById(999L)
        );

        assertEquals(
                HttpStatus.NOT_FOUND,
                exception.getStatusCode()
        );

        assertEquals(
                "Product not found with id: 999",
                exception.getReason()
        );

        verify(repository).findById(999L);
    }

    /**
     * Tests that all product information, including
     * the low stock threshold, can be updated.
     */
    @Test
    void shouldUpdateProduct() {

        Product existingProduct = createSampleProduct();

        Product updatedProduct = new Product(
                "Dell Laptop",
                "LAP-002",
                "Updated laptop",
                new BigDecimal("7500.00")
        );

        updatedProduct.setLowStockThreshold(8);

        when(repository.findById(1L))
                .thenReturn(Optional.of(existingProduct));

        when(repository.save(existingProduct))
                .thenReturn(existingProduct);

        Product result =
                service.updateProduct(1L, updatedProduct);

        assertEquals("Dell Laptop", result.getName());
        assertEquals("LAP-002", result.getSku());
        assertEquals("Updated laptop", result.getDescription());

        assertEquals(
                new BigDecimal("7500.00"),
                result.getPrice()
        );

        assertEquals(8, result.getLowStockThreshold());

        verify(repository).save(existingProduct);
    }

    /**
     * Tests that updating a product with a SKU
     * belonging to another product is rejected.
     */
    @Test
    void shouldRejectUpdateWithDuplicateSku() {

        Product existingProduct = createSampleProduct();

        Product updatedProduct = new Product(
                "Dell Laptop",
                "LAP-002",
                "Updated laptop",
                new BigDecimal("7500.00")
        );

        when(repository.findById(1L))
                .thenReturn(Optional.of(existingProduct));

        when(repository.existsBySkuAndIdNot("LAP-002", 1L))
                .thenReturn(true);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.updateProduct(1L, updatedProduct)
        );

        assertEquals(
                HttpStatus.CONFLICT,
                exception.getStatusCode()
        );

        verify(repository, never())
                .save(any(Product.class));
    }

    
/**
 * Tests that the product service rejects a negative
 * low stock threshold with HTTP 400 Bad Request.
 *
 * Uses a mocked product to bypass model-level validation
 * and test service-level validation independently.
 */
@Test
void shouldRejectNegativeLowStockThreshold() {

    Product existingProduct = createSampleProduct();
    Product updatedProduct = mock(Product.class);

    when(updatedProduct.getSku())
            .thenReturn("LAP-001");

    when(updatedProduct.getLowStockThreshold())
            .thenReturn(-1);

    when(repository.findById(1L))
            .thenReturn(Optional.of(existingProduct));

    ResponseStatusException exception = assertThrows(
            ResponseStatusException.class,
            () -> service.updateProduct(1L, updatedProduct)
    );

    assertEquals(
            HttpStatus.BAD_REQUEST,
            exception.getStatusCode()
    );

    assertEquals(
            "Low stock threshold must be zero or greater",
            exception.getReason()
    );

    verify(repository, never())
            .save(any(Product.class));
}

    /**
     * Tests that a product with zero stock and no
     * stock movement history can be safely deleted.
     *
     * Verifies that the inventory record is deleted
     * before the product.
     */
    @Test
    void shouldDeleteProduct() {

        Product product = createSampleProduct();

        Inventory inventory = new Inventory(product, 0);

        when(repository.findById(1L))
                .thenReturn(Optional.of(product));

        when(inventoryRepository.findByProductId(1L))
                .thenReturn(Optional.of(inventory));

        when(stockMovementRepository.existsByProductId(1L))
                .thenReturn(false);

        service.deleteProduct(1L);

        InOrder inOrder = inOrder(
                inventoryRepository,
                repository
        );

        inOrder.verify(inventoryRepository)
                .delete(inventory);

        inOrder.verify(inventoryRepository)
                .flush();

        inOrder.verify(repository)
                .delete(product);
    }

    /**
     * Tests that a product without an inventory record
     * can be deleted if it has no stock movement history.
     */
    @Test
    void shouldDeleteProductWithoutInventory() {

        Product product = createSampleProduct();

        when(repository.findById(1L))
                .thenReturn(Optional.of(product));

        when(inventoryRepository.findByProductId(1L))
                .thenReturn(Optional.empty());

        when(stockMovementRepository.existsByProductId(1L))
                .thenReturn(false);

        service.deleteProduct(1L);

        verify(repository).delete(product);

        verify(inventoryRepository, never())
                .delete(any(Inventory.class));
    }

    /**
     * Tests that a product with available stock
     * cannot be deleted.
     */
    @Test
    void shouldRejectDeletionWhenStockExists() {

        Product product = createSampleProduct();

        Inventory inventory = new Inventory(product, 15);

        when(repository.findById(1L))
                .thenReturn(Optional.of(product));

        when(inventoryRepository.findByProductId(1L))
                .thenReturn(Optional.of(inventory));

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.deleteProduct(1L)
        );

        assertEquals(
                HttpStatus.CONFLICT,
                exception.getStatusCode()
        );

        assertEquals(
                "Cannot delete a product with available stock",
                exception.getReason()
        );

        verify(repository, never())
                .delete(any(Product.class));

        verify(inventoryRepository, never())
                .delete(any(Inventory.class));
    }

    /**
     * Tests that a product with stock movement history
     * cannot be deleted, even when its stock quantity is zero.
     */
    @Test
    void shouldRejectDeletionWhenHistoryExists() {

        Product product = createSampleProduct();

        Inventory inventory = new Inventory(product, 0);

        when(repository.findById(1L))
                .thenReturn(Optional.of(product));

        when(inventoryRepository.findByProductId(1L))
                .thenReturn(Optional.of(inventory));

        when(stockMovementRepository.existsByProductId(1L))
                .thenReturn(true);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.deleteProduct(1L)
        );

        assertEquals(
                HttpStatus.CONFLICT,
                exception.getStatusCode()
        );

        assertEquals(
                "Cannot delete a product with stock movement history",
                exception.getReason()
        );

        verify(repository, never())
                .delete(any(Product.class));

        verify(inventoryRepository, never())
                .delete(any(Inventory.class));
    }

    /**
     * Tests that deleting a nonexistent product
     * throws HTTP 404 Not Found.
     */
    @Test
    void shouldRejectDeletionWhenProductNotFound() {

        when(repository.findById(999L))
                .thenReturn(Optional.empty());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.deleteProduct(999L)
        );

        assertEquals(
                HttpStatus.NOT_FOUND,
                exception.getStatusCode()
        );

        verify(repository, never())
                .delete(any(Product.class));

        verifyNoInteractions(inventoryRepository);
        verifyNoInteractions(stockMovementRepository);
    }
}