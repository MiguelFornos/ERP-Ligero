namespace ERP.API.DTOs.Users
{
    public class UpdateUserDto
    {
        // Opcional: solo se cambia si viene informado
        public string? Password { get; set; }

        // Opcional: permite cambiar rol
        public int? RoleId { get; set; }
    }
}

