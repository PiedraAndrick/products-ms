import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PrismaClient } from '@prisma/client';
import { PaginationDTO } from 'src/common';

@Injectable()
export class ProductsService extends PrismaClient implements OnModuleInit {
  onModuleInit() {
    this.$connect();
    console.log('Database connected');
  }
  create(createProductDto: CreateProductDto) {

    return this.product.create({
      data: createProductDto
    });
  }

  async findAll( paginationDTO : PaginationDTO ) {
    const { page, limit } = paginationDTO;
    const totalPages = await this.product.count({where:{available:true}});
    const lastPage = Math.ceil(totalPages / limit);
    return {
      data: await this.product.findMany({
      take: limit,
      where: { available: true },
      skip: (page - 1) * limit
    }),
    meta: { 
      tota: totalPages,
      page:page,
      lastPage: lastPage
     }

    } 
  }

  async findOne(id: number) {
    
    const product = await this.product.findFirst({
      where: { id, available: true }
    });

    if (product!.available === false) {
      throw new NotFoundException(`Product with ID ${id} not exists`);
    }

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    return product;
  }

  async update(id: number, updateProductDto: UpdateProductDto) {
    
    const {id:__ , ...data} = updateProductDto;
    await this.findOne(id);

    return this.product.update({
      where: { id },
      data: data
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return await this.product.update({
      where: { id },
      data: { available: false }
    });
  }
}
