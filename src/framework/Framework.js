const http = require('http');
const fs = require('fs');
const path = require('path');

class Framework {
    constructor() {
        this.routes = {
            GET: {},
            POST: {},
            PUT: {},
            PATCH: {},
            DELETE: {}
        };
        this.middlewares = [];
    }


    use(middleware) {
        this.middlewares.push(middleware);
        return this;
    }

    get(path, handler) {
        this.routes.GET[path] = handler;
        return this;
    }

    post(path, handler) {
        this.routes.POST[path] = handler;
        return this;
    }

    put(path, handler) {
        this.routes.PUT[path] = handler;
        return this;
    }

    patch(path, handler) {
        this.routes.PATCH[path] = handler;
        return this;
    }

    delete(path, handler) {
        this.routes.DELETE[path] = handler;
        return this;
    }

 
    handleRequest(req, res) {
 
        req.params = {};
        req.query = {};
        req.body = {};

     
        const url = new URL(req.url, `http://${req.headers.host}`);
        req.pathname = url.pathname;
        req.query = Object.fromEntries(url.searchParams);

      
        const contentType = req.headers['content-type'] || '';
        
        if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
            let body = '';
            req.on('data', chunk => {
                body += chunk.toString();
            });
            
            req.on('end', () => {
                try {
                    if (contentType.includes('application/json') && body) {
                        req.body = JSON.parse(body);
                    } else if (contentType.includes('application/x-www-form-urlencoded')) {
                        const params = new URLSearchParams(body);
                        req.body = Object.fromEntries(params);
                    }
                } catch (e) {
                    req.body = {};
                }
                
                this.processRequest(req, res);
            });
        } else {
            this.processRequest(req, res);
        }
    }

 
    async processRequest(req, res) {
        const { method, pathname } = req;
        const routeKey = this.routes[method]?.[pathname];

        if (!routeKey) {
            const dynamicRoute = this.findDynamicRoute(method, pathname);
            if (dynamicRoute) {
                req.params = dynamicRoute.params;
                this.executeHandler(dynamicRoute.handler, req, res);
                return;
            }
            this.sendError(res, 404, 'Маршрут не найден');
            return;
        }

        this.executeHandler(routeKey, req, res);
    }

    findDynamicRoute(method, pathname) {
        const routePaths = Object.keys(this.routes[method] || {});
        
        for (const routePath of routePaths) {
            const paramNames = [];
            const regexPath = routePath.replace(/:([^/]+)/g, (_, paramName) => {
                paramNames.push(paramName);
                return '([^/]+)';
            });
            
            const regex = new RegExp(`^${regexPath}$`);
            const match = pathname.match(regex);
            
            if (match) {
                const params = {};
                paramNames.forEach((name, index) => {
                    params[name] = match[index + 1];
                });
                return { handler: this.routes[method][routePath], params };
            }
        }
        return null;
    }


    async executeHandler(handler, req, res) {
        const executeMiddleware = async (index) => {
            if (index < this.middlewares.length) {
                const middleware = this.middlewares[index];
                await middleware(req, res, () => executeMiddleware(index + 1));
            } else {
                handler(req, res);
            }
        };
        
        await executeMiddleware(0);
    }


    sendError(res, statusCode, message) {
        res.writeHead(statusCode, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: message }));
    }

    listen(port, handler) {
        const server = http.createServer((req, res) => {
 
            res.send = (data) => {
                if (typeof data === 'object') {
                    res.json(data);
                } else {
                    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
                    res.end(data);
                }
            };

            res.json = (data) => {
                res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify(data));
            };

            res.status = (code) => {
                res.writeHead(code, { 'Content-Type': 'application/json' });
                return res;
            };

            this.handleRequest(req, res);
        });

        server.listen(port, () => {
            console.log(`🚀 Сервер запущен на порту ${port}`);
            if (handler) handler();
        });

        return server;
    }
}


module.exports = Framework;