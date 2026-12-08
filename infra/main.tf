terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
}

variable "docker_host" {
  description = "Windows: npipe:////./pipe/docker_engine"
  default     = "unix:///var/run/docker.sock"
}

# Certificado de un antivirus o proxy que intercepta HTTPS (ver Dockerfile).
# En esta máquina: -var 'ca_certificado=C:/certs/empresa.cer'. Sin él, el build no lo usa.
variable "ca_certificado" {
  description = "Ruta al certificado que se pasa al build como secreto \"ca\" (opcional)"
  type        = string
  default     = null
}

provider "docker" {
  host = var.docker_host
}

locals {
  ambiente = terraform.workspace
  puerto   = lookup({ pruebas = 3001, produccion = 3002 }, terraform.workspace, 3000)
}

resource "docker_image" "app" {
  name = "turnos:${local.ambiente}"
  build {
    # Rutas absolutas: con buildx, un dockerfile relativo se busca desde donde corre terraform.
    context    = abspath("${path.module}/..")
    dockerfile = abspath("${path.module}/../Dockerfile")
    # El Dockerfile usa RUN --mount=type=secret, que solo entiende BuildKit (el builder clásico no).
    builder = "default"
    dynamic "secrets" {
      for_each = var.ca_certificado == null ? [] : [var.ca_certificado]
      content {
        id  = "ca"
        src = secrets.value
      }
    }
  }
  triggers = {
    codigo = sha1(join("", [for f in fileset("${path.module}/../src", "**") : filesha1("${path.module}/../src/${f}")]))
  }
}

resource "docker_container" "app" {
  name    = "turnos-${local.ambiente}"
  image   = docker_image.app.image_id
  restart = "unless-stopped"
  env     = ["APP_VERSION=${local.ambiente}"]
  ports {
    internal = 3000
    external = local.puerto
  }
}

output "url" {
  value = "http://localhost:${local.puerto}"
}
