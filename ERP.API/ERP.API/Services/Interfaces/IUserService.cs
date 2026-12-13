using ERP.API.DTOs.Users;

namespace ERP.API.Services.Interfaces
{
    public interface IUserService
    {
        IEnumerable<UserResponseDto> GetAll();
        UserResponseDto? GetById(int id);
        void Create(CreateUserDto dto);
        bool Update(int id, UpdateUserDto dto);
        bool Disable(int id);
    }
}
