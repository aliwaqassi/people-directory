<?php
namespace Tests\Feature;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;

final class UsersTest extends CIUnitTestCase
{
    use DatabaseTestTrait;
    use FeatureTestTrait;
    protected $namespace = 'App';
    protected $refresh = true;
    protected $seed = 'App\Database\Seeds\UserSeeder';
    private function payload(array $changes = []): array
    {
        return array_replace(['first_name'=>'Test','last_name'=>'Person','email'=>'test@example.com','gender'=>'Non-binary','age'=>28,'telephone'=>null], $changes);
    }
    private function jsonCall(string $method, string $path, array $data)
    {
        return $this->withHeaders(['Content-Type'=>'application/json'])->withBody(json_encode($data))->call($method, $path);
    }
    public function testSeededListAndIndividualLookup(): void
    {
        $result = $this->get('/users');
        $result->assertStatus(200);
        $rows = json_decode($result->getJSON(), true)['data'];
        $this->assertCount(10, $rows);
        $this->assertIsInt($rows[0]['age']);
        $this->get('/users/' . $rows[0]['id'])->assertStatus(200);
        $this->get('/users/99999')->assertStatus(404);
    }
    public function testCreateUpdateRetainEmailAndDelete(): void
    {
        $created = $this->jsonCall('post', '/users', $this->payload());
        $created->assertStatus(201);
        $id = json_decode($created->getJSON(), true)['data']['id'];
        $updated = $this->jsonCall('put', '/users/' . $id, $this->payload(['age'=>29]));
        $updated->assertStatus(200);
        $this->assertSame(29, json_decode($updated->getJSON(), true)['data']['age']);
        $deleted = $this->delete('/users/' . $id);
        $deleted->assertStatus(204);
        $this->assertSame('', $deleted->response()->getBody());
        $this->get('/users/' . $id)->assertStatus(404);
        $this->delete('/users/' . $id)->assertStatus(404);
    }
    public function testValidationAndDuplicateEmailOnCreateAndUpdate(): void
    {
        $invalid = $this->jsonCall('post','/users',$this->payload(['first_name'=>'  ','email'=>'invalid','age'=>-1]));
        $invalid->assertStatus(422);
        $errors = json_decode($invalid->getJSON(),true)['errors'];
        $this->assertArrayHasKey('email',$errors);
        $this->assertArrayHasKey('first_name',$errors);
        $this->assertArrayHasKey('age',$errors);
        $this->jsonCall('post','/users',[])->assertStatus(422);
        $this->jsonCall('post','/users',$this->payload(['email'=>' AMINA.KHAN@example.com ']))->assertStatus(422);
        $this->jsonCall('put','/users/1',$this->payload(['email'=>'daniel.rivera@example.com']))->assertStatus(422);
        $this->jsonCall('put','/users/99999',$this->payload())->assertStatus(404);
    }
    public function testMalformedJsonAndWrongTypesDoNotCrash(): void
    {
        $this->withHeaders(['Content-Type'=>'application/json'])->withBody('{broken')->post('/users')->assertStatus(422);
        $this->withHeaders(['Content-Type'=>'application/json'])->withBody('[]')->post('/users')->assertStatus(422);
        $this->jsonCall('post','/users',$this->payload(['first_name'=>['bad'],'age'=>true]))->assertStatus(422);
    }
    public function testOptionalPhoneAndZeroAgeAndMassAssignment(): void
    {
        $result = $this->jsonCall('post','/users',$this->payload(['age'=>0,'telephone'=>'','id'=>10000]));
        $result->assertStatus(201);
        $row = json_decode($result->getJSON(),true)['data'];
        $this->assertNull($row['telephone']);
        $this->assertSame(0,$row['age']);
        $this->assertNotSame(10000,$row['id']);
    }
    public function testCorsPreflight(): void
    {
        $result = $this->withHeaders(['Origin'=>'http://localhost:5173','Access-Control-Request-Method'=>'PUT','Access-Control-Request-Headers'=>'content-type'])->options('/users/1');
        $result->assertStatus(204);
        $result->assertHeader('Access-Control-Allow-Origin','http://localhost:5173');
    }
    public function testUntrustedOriginHasNoCorsPermission(): void
    {
        // FeatureTestTrait reuses the response object in this PHP process.
        // Start with a clean header bag, as a separate HTTP request would.
        service('response')->removeHeader('Access-Control-Allow-Origin');
        $bad = $this->withHeaders(['Origin'=>'https://untrusted.example'])->get('/users');
        $this->assertSame('', $bad->response()->getHeaderLine('Access-Control-Allow-Origin'));
    }
}
