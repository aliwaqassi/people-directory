<?php
namespace App\Validation;
final class UserInput
{
    public static function normalize(array $input): array
    {
        $data = array_intersect_key($input, array_flip(['first_name','last_name','email','gender','telephone','age']));
        foreach ($data as $key => $value) {
            if (is_string($value)) $data[$key] = trim($value);
        }
        if (isset($data['email']) && is_string($data['email'])) $data['email'] = strtolower($data['email']);
        if (($data['telephone'] ?? '') === '') $data['telephone'] = null;
        return $data;
    }
    public static function rules(): array
    {
        return [
            'first_name' => 'required|string|max_length[80]',
            'last_name' => 'required|string|max_length[80]',
            'email' => 'required|string|valid_email|max_length[254]',
            'gender' => 'required|string|max_length[40]',
            'telephone' => 'permit_empty|string|max_length[30]',
            'age' => 'required|integer|greater_than_equal_to[0]|less_than_equal_to[130]',
        ];
    }
}
