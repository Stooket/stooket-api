import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import { ValidationPipe } from '@nestjs/common'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import { apiReference, type ApiReferenceOptions } from '@scalar/nestjs-api-reference'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  // app.setGlobalPrefix('api')
  app.useGlobalPipes(new ValidationPipe({ transform: true }))
  app.enableCors({
    origin: ['http://localhost:3001', 'https://stooket-web.onrender.com'],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  })

  const config = new DocumentBuilder()
    .setTitle('Stooket API')
    .setVersion('0.0.1-a.1')
    .addTag('stooket')
    .build()
  const documentFactory = () => SwaggerModule.createDocument(app, config)
  SwaggerModule.setup('api', app, documentFactory)

  app.use(
    '/reference',
    apiReference({
      theme: 'solarized',
      content: documentFactory,
    }) as ApiReferenceOptions,
  )

  await app.listen(process.env.PORT ?? 3000)
}
bootstrap()
