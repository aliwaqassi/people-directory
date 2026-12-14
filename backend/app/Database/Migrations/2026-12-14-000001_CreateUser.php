<?php
namespace App\Database\Migrations;
use CodeIgniter\Database\Migration;
class CreateUser extends Migration
{
    public function up()
    {
        $this->forge->addField([
            'id' => ['type' => 'INT', 'unsigned' => true, 'auto_increment' => true],
            'first_name' => ['type' => 'VARCHAR', 'constraint' => 80],
            'last_name' => ['type' => 'VARCHAR', 'constraint' => 80],
            'email' => ['type' => 'VARCHAR', 'constraint' => 254],
            'gender' => ['type' => 'VARCHAR', 'constraint' => 40],
            'telephone' => ['type' => 'VARCHAR', 'constraint' => 30, 'null' => true],
            'age' => ['type' => 'INT', 'unsigned' => true],
        ]);
        $this->forge->addKey('id', true);
        $this->forge->addUniqueKey('email');
        $this->forge->createTable('USER');
    }
    public function down() { $this->forge->dropTable('USER'); }
}
