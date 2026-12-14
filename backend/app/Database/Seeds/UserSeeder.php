<?php
namespace App\Database\Seeds;
use CodeIgniter\Database\Seeder;
class UserSeeder extends Seeder
{
    public function run()
    {
        $names = [['Amina','Khan','Female'],['Daniel','Rivera','Male'],['Sofia','Chen','Female'],['Omar','Hassan','Male'],['Emma','Wilson','Female'],['Lucas','Martin','Male'],['Noor','Ahmed','Non-binary'],['Isabella','Garcia','Female'],['Ethan','Brooks','Male'],['Maya','Patel','Female']];
        foreach ($names as $i => [$first, $last, $gender]) {
            $email = strtolower($first . '.' . $last) . '@example.com';
            if ($this->db->table('USER')->where('email', $email)->countAllResults() > 0) continue;
            $this->db->table('USER')->insert(['first_name'=>$first,'last_name'=>$last,'email'=>$email,'gender'=>$gender,'telephone'=>$i % 3 ? '+1 202 555 01' . str_pad((string)$i,2,'0',STR_PAD_LEFT) : null,'age'=>24+$i*3]);
        }
    }
}
