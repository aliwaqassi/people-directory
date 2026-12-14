<?php
namespace App\Models;
use CodeIgniter\Model;
class UserModel extends Model
{
    protected $table = 'USER';
    protected $allowedFields = ['first_name', 'last_name', 'email', 'gender', 'telephone', 'age'];
    protected $returnType = 'array';
    protected array $casts = ['id' => 'int', 'age' => 'int'];
}
