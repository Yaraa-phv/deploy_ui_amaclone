package com.amaclone.api.service;

import com.amaclone.api.dto.UserDTO;
import com.amaclone.api.entity.Address;
import com.amaclone.api.entity.User;
import com.amaclone.api.repository.AddressRepository;
import com.amaclone.api.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final AddressRepository addressRepository;

    public List<User> findAll() { return userRepository.findAll(); }
    public Optional<User> findById(String id) { return userRepository.findById(id); }
    public Optional<User> findByEmail(String email) { return userRepository.findByEmail(email); }

    public UserDTO toDTO(User user) {
        List<UserDTO.AddressDTO> addressDTOs = user.getAddresses() != null ?
            user.getAddresses().stream()
                .map(addr -> UserDTO.AddressDTO.builder()
                    .id(addr.getId())
                    .isDefault(addr.getIsDefault())
                    .name(addr.getName())
                    .street(addr.getStreet())
                    .city(addr.getCity())
                    .state(addr.getState())
                    .zip(addr.getZip())
                    .country(addr.getCountry())
                    .phone(addr.getPhone())
                    .build())
                .collect(Collectors.toList()) : List.of();

        return UserDTO.builder()
            .id(user.getId())
            .name(user.getName())
            .email(user.getEmail())
            .avatar(user.getAvatar())
            .phone(user.getPhone())
            .memberSince(user.getMemberSince())
            .role(user.getRole())
            .addresses(addressDTOs)
            .build();
    }

    @Transactional
    public User save(User user) { return userRepository.save(user); }

    @Transactional
    public User addAddress(String userId, Address address) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        address.setUser(user);
        user.getAddresses().add(address);
        return userRepository.save(user);
    }

    public void deleteById(String id) { userRepository.deleteById(id); }
}
