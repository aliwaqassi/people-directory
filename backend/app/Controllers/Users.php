<?php
namespace App\Controllers;
use App\Services\UserService;
use App\Validation\UserInput;
use CodeIgniter\HTTP\ResponseInterface;
final class Users extends BaseController
{
    private function service(): UserService { return new UserService(); }
    private function error(string $message, int $status, array $errors = []): ResponseInterface
    { return $this->response->setStatusCode($status)->setJSON(['message' => $message, 'errors' => (object) $errors]); }
    public function index(): ResponseInterface { return $this->response->setJSON(['data' => $this->service()->all()]); }
    public function show(int $id): ResponseInterface
    {
        $user = $this->service()->find($id);
        return $user ? $this->response->setJSON(['data' => $user]) : $this->error('User not found.', 404);
    }
    public function create(): ResponseInterface { return $this->write(); }
    public function update(int $id): ResponseInterface
    {
        if (!$this->service()->find($id)) return $this->error('User not found.', 404);
        return $this->write($id);
    }
    private function write(?int $id = null): ResponseInterface
    {
        if (!$this->request->is('json')) return $this->error('Send a JSON object with Content-Type application/json.', 422);
        try { $body = $this->request->getJSON(); }
        catch (\Throwable) { return $this->error('Invalid JSON body.', 422); }
        if (!is_object($body)) return $this->error('Send a JSON object.', 422);
        $data = UserInput::normalize((array) $body);
        if (!$this->validateData($data, UserInput::rules())) return $this->error('Please check the highlighted fields.', 422, $this->validator->getErrors());
        try { $user = $this->service()->save($data, $id); }
        catch (\DomainException $e) { return $this->error('Please check the highlighted fields.', 422, ['email' => $e->getMessage()]); }
        if ($id === null) $this->response->setHeader('Location', base_url('users/' . $user['id']));
        return $this->response->setStatusCode($id === null ? 201 : 200)->setJSON(['data' => $user]);
    }
    public function delete(int $id): ResponseInterface
    {
        if (!$this->service()->find($id)) return $this->error('User not found.', 404);
        $this->service()->delete($id);
        return $this->response->setStatusCode(204)->setBody('');
    }
}
