package com.amaclone.api.controller;

import com.amaclone.api.dto.OrderDTO;
import com.amaclone.api.entity.Order;
import com.amaclone.api.entity.User;
import com.amaclone.api.service.OrderService;
import com.amaclone.api.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@Tag(name = "Orders", description = "Order management — customers place & view own orders; sellers view all orders & update status")
@SecurityRequirement(name = "bearerAuth")
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class OrderController {

    private final OrderService orderService;
    private final UserService userService;

    // ── SELLER — full order visibility & status management ────────────────────

    @GetMapping
    @Operation(summary = "Get ALL orders [SELLER only — seller dashboard]")
    public ResponseEntity<List<OrderDTO>> getAllOrders(
            @RequestParam(required = false) String status) {
        List<Order> orders = status != null
            ? orderService.findByStatus(status)
            : orderService.findAll();
        return ResponseEntity.ok(orders.stream().map(orderService::toDTO).collect(Collectors.toList()));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Update order status [SELLER only — e.g. Processing → Shipped → Delivered]")
    public ResponseEntity<OrderDTO> updateOrderStatus(
            @PathVariable String id,
            @RequestBody String status) {
        return orderService.findById(id)
            .map(order -> {
                order.setStatus(status.replace("\"", ""));
                return ResponseEntity.ok(orderService.toDTO(orderService.save(order)));
            })
            .orElse(ResponseEntity.notFound().build());
    }

    // ── CUSTOMER or SELLER — own orders ───────────────────────────────────────

    @GetMapping("/my-orders")
    @Operation(summary = "Get orders placed by the logged-in user [CUSTOMER or SELLER]")
    public ResponseEntity<List<OrderDTO>> getMyOrders(
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = resolveUser(userDetails);
        return ResponseEntity.ok(
            orderService.findByUserId(user.getId()).stream()
                .map(orderService::toDTO).collect(Collectors.toList())
        );
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a single order [own order for CUSTOMER; any order for SELLER]")
    public ResponseEntity<OrderDTO> getOrderById(
            @PathVariable String id,
            @AuthenticationPrincipal UserDetails userDetails) {
        Order order = orderService.findById(id).orElse(null);
        if (order == null) return ResponseEntity.notFound().build();
        boolean isSeller = isSeller(userDetails);
        if (!isSeller) {
            User user = resolveUser(userDetails);
            if (!order.getUserId().equals(user.getId())) {
                throw new AccessDeniedException("You can only view your own orders");
            }
        }
        return ResponseEntity.ok(orderService.toDTO(order));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Get orders for a specific user [own orders for CUSTOMER; any user for SELLER]")
    public ResponseEntity<List<OrderDTO>> getOrdersByUserId(
            @PathVariable String userId,
            @AuthenticationPrincipal UserDetails userDetails) {
        if (!isSeller(userDetails)) {
            User me = resolveUser(userDetails);
            if (!me.getId().equals(userId)) {
                throw new AccessDeniedException("You can only view your own orders");
            }
        }
        return ResponseEntity.ok(
            orderService.findByUserId(userId).stream()
                .map(orderService::toDTO).collect(Collectors.toList())
        );
    }

    @PostMapping
    @Operation(summary = "Place a new order [CUSTOMER or SELLER]")
    public ResponseEntity<OrderDTO> createOrder(
            @RequestBody OrderDTO orderDTO,
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = resolveUser(userDetails);
        orderDTO.setUserId(user.getId());
        if (orderDTO.getId() == null || orderDTO.getId().isBlank()) {
            orderDTO.setId("ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        }
        if (orderDTO.getDate() == null || orderDTO.getDate().isBlank()) {
            orderDTO.setDate(LocalDate.now().toString());
        }
        if (orderDTO.getStatus() == null || orderDTO.getStatus().isBlank()) {
            orderDTO.setStatus("Processing");
        }
        Order order = orderService.createFromDTO(orderDTO);
        return ResponseEntity.ok(orderService.toDTO(order));
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private User resolveUser(UserDetails userDetails) {
        return userService.findByEmail(userDetails.getUsername())
            .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private boolean isSeller(UserDetails userDetails) {
        return userDetails.getAuthorities().stream()
            .anyMatch(a -> a.getAuthority().equals("ROLE_SELLER"));
    }
}
