package com.amaclone.api.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Contact;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import io.swagger.v3.oas.annotations.servers.Server;
import org.springframework.context.annotation.Configuration;

@Configuration
@OpenAPIDefinition(
    info = @Info(
        title       = "AmaClone API",
        version     = "1.0.0",
        description = "RESTful backend for the AmaClone (Amazon clone) project.\n\n" +
                      "**For Demonstration:**\n" +
                      "Customer User : john.doe@example.com | pass123\n" +
                      "Seller User : jane.smith@example.com | pass123\n",
        contact     = @Contact(name = "AmaClone Team")
    ),
    servers = {
        @Server(url = "http://localhost:8081", description = "Local development"),
        @Server(url = "https://your-service.railway.app", description = "Production — Railway")
    }
)
@SecurityScheme(
    name        = "bearerAuth",
    type        = SecuritySchemeType.HTTP,
    scheme      = "bearer",
    bearerFormat = "JWT",
    description = "Paste your JWT token here. Get it from POST /api/auth/login"
)
public class OpenApiConfig {
}
