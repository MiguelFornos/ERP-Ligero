
# Etapa 1: Construcción
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build

WORKDIR /src

# Copiar el proyecto
COPY ["ERP.API/ERP.API/ERP.API.csproj", "ERP.API/ERP.API/"]

# Restaurar dependencias
RUN dotnet restore "ERP.API/ERP.API/ERP.API.csproj"

# Copiar el resto del código
COPY . .

# Publicar la aplicación
WORKDIR /src/ERP.API/ERP.API

RUN dotnet publish "ERP.API.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Etapa 2: Ejecución
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final

WORKDIR /app

# Puerto utilizado por Render
ENV ASPNETCORE_HTTP_PORTS=10000

EXPOSE 10000

# Copiar archivos publicados
COPY --from=build /app/publish .

# Iniciar API
ENTRYPOINT ["dotnet", "ERP.API.dll"]
