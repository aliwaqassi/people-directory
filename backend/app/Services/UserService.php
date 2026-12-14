<?php
namespace App\Services;
use App\Models\UserModel;
use CodeIgniter\Database\Exceptions\DatabaseException;
final class UserService
{
    public function __construct(private UserModel $users = new UserModel()) {}
    public function all(): array { return $this->users->orderBy('id', 'DESC')->findAll(); }
    public function find(int $id): ?array { return $this->users->find($id); }
    public function save(array $data, ?int $id = null): array
    {
        // Domain invariant also protects non-HTTP callers. The unique index closes races.
        $existing = $this->users->where('email', $data['email'])->first();
        if ($existing && (int) $existing['id'] !== $id) {
            throw new \DomainException('This email is already in use.');
        }
        try {
            if ($id === null) $id = (int) $this->users->insert($data, true);
            else $this->users->update($id, $data);
        } catch (DatabaseException $e) {
            // Translate only an email uniqueness violation, never hide unrelated DB failures.
            if (str_contains(strtolower($e->getMessage()), 'unique') || $e->getCode() === 1062) {
                throw new \DomainException('This email is already in use.', 0, $e);
            }
            throw $e;
        }
        return $this->find($id);
    }
    public function delete(int $id): void { $this->users->delete($id); }
}
