import type { CreateOrderResult, Order } from "@bazta/types";
import { Body, Controller, Get, HttpCode, Param, Post } from "@nestjs/common";
import { CreateOrderDto } from "./dto/create-order.dto.js";
import { OrdersService } from "./orders.service.js";

@Controller("orders")
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  create(@Body() dto: CreateOrderDto): Promise<CreateOrderResult> {
    return this.orders.create(dto);
  }

  @Get(":id")
  findOne(@Param("id") id: string): Promise<Order> {
    return this.orders.findOne(id);
  }

  @Post(":id/confirm-payment")
  @HttpCode(200)
  confirmPayment(@Param("id") id: string): Promise<Order> {
    return this.orders.confirmPayment(id);
  }
}
