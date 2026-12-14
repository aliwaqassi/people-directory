<?php
use CodeIgniter\Router\RouteCollection;
/** @var RouteCollection $routes */
$routes->setAutoRoute(false);
$routes->get('users', 'Users::index');
$routes->get('users/(:num)', 'Users::show/$1');
$routes->post('users', 'Users::create');
$routes->put('users/(:num)', 'Users::update/$1');
$routes->delete('users/(:num)', 'Users::delete/$1');
$routes->options('users', static fn () => response()->setStatusCode(204));
$routes->options('users/(:num)', static fn () => response()->setStatusCode(204));
