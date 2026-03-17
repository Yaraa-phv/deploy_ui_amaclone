package com.amaclone.api.service;

import com.amaclone.api.dto.OrderDTO;
import com.amaclone.api.entity.Order;
import com.amaclone.api.entity.OrderItem;
import com.amaclone.api.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {
    private final OrderRepository orderRepository;

    public List<Order> findAll() {
        return orderRepository.findAll();
    }

    public Optional<Order> findById(String id) {
        return orderRepository.findById(id);
    }

    public List<Order> findByUserId(String userId) {
        return orderRepository.findByUserIdOrderByDateDesc(userId);
    }

    public List<Order> findByStatus(String status) {
        return orderRepository.findByStatus(status);
    }

    public OrderDTO toDTO(Order order) {
        List<OrderDTO.OrderItemDTO> itemDTOs = order.getItems() != null ?
            order.getItems().stream()
                .map(item -> OrderDTO.OrderItemDTO.builder()
                    .productId(item.getProductId())
                    .name(item.getName())
                    .quantity(item.getQuantity())
                    .price(item.getPrice())
                    .image(item.getImage())
                    .build())
                .collect(Collectors.toList()) : List.of();

        OrderDTO.ShippingAddressDTO shippingDTO = OrderDTO.ShippingAddressDTO.builder()
            .name(order.getShippingName())
            .street(order.getShippingStreet())
            .city(order.getShippingCity())
            .state(order.getShippingState())
            .zip(order.getShippingZip())
            .country(order.getShippingCountry())
            .build();

        return OrderDTO.builder()
            .id(order.getId())
            .date(order.getDate())
            .status(order.getStatus())
            .total(order.getTotal())
            .userId(order.getUserId())
            .items(itemDTOs)
            .shippingAddress(shippingDTO)
            .build();
    }

    @Transactional
    public Order save(Order order) {
        if (order.getItems() != null) {
            for (OrderItem item : order.getItems()) {
                item.setOrder(order);
            }
        }
        return orderRepository.save(order);
    }

    @Transactional
    public Order createFromDTO(OrderDTO dto) {
        Order order = Order.builder()
            .id(dto.getId())
            .date(dto.getDate())
            .status(dto.getStatus())
            .total(dto.getTotal())
            .userId(dto.getUserId())
            .shippingName(dto.getShippingAddress() != null ? dto.getShippingAddress().getName() : null)
            .shippingStreet(dto.getShippingAddress() != null ? dto.getShippingAddress().getStreet() : null)
            .shippingCity(dto.getShippingAddress() != null ? dto.getShippingAddress().getCity() : null)
            .shippingState(dto.getShippingAddress() != null ? dto.getShippingAddress().getState() : null)
            .shippingZip(dto.getShippingAddress() != null ? dto.getShippingAddress().getZip() : null)
            .shippingCountry(dto.getShippingAddress() != null ? dto.getShippingAddress().getCountry() : null)
            .build();

        if (dto.getItems() != null) {
            List<OrderItem> items = dto.getItems().stream()
                .map(itemDTO -> OrderItem.builder()
                    .productId(itemDTO.getProductId())
                    .name(itemDTO.getName())
                    .quantity(itemDTO.getQuantity())
                    .price(itemDTO.getPrice())
                    .image(itemDTO.getImage())
                    .order(order)
                    .build())
                .collect(Collectors.toList());
            order.setItems(items);
        }

        return orderRepository.save(order);
    }

    public void deleteById(String id) {
        orderRepository.deleteById(id);
    }
}
