import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
  Query,
} from '@nestjs/common'
import { ProductsService } from './products.service'
import { CreateProductDto } from './dto/create-product.dto'
import { UpdateProductDto } from './dto/update-product.dto'
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth/jwt-auth.guard'
import { PaginationDto } from 'src/utils/pagination.dto'
import { FilterProductDto } from './dto/filter-product.dto'
import { ApiOkResponse, ApiOperation } from '@nestjs/swagger'

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @ApiOperation({ summary: 'Create new product' })
  @ApiOkResponse({ type: CreateProductDto })
  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() createProductDto: CreateProductDto, @Req() req) {
    return this.productsService.create(createProductDto, req.user.id)
  }

  @Get()
  findAll(@Query() paginationDto: PaginationDto, @Query() filterProduct: FilterProductDto) {
    return this.productsService.findAll(paginationDto, filterProduct)
  }

  @Get('/user/:id')
  findAllByUser(@Param('id') id: string, @Query() paginationDto: PaginationDto) {
    return this.productsService.findAllByUser(id, paginationDto)
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(id)
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    return this.productsService.update(id, updateProductDto)
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productsService.remove(id)
  }
}
