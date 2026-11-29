#key pair
resource aws_key_pair my_key {
    key_name = "mega-shop-app-key"
    public_key = file("mega-shop-app-key.pub")
}

#VPC
resource "aws_default_vpc" "default" {
  
}

#Security group
resource "aws_security_group" "my_security_group" {
  name = "mega-shop-app-sg"
  description = "This will add tf generated security group"
  vpc_id = aws_default_vpc.default.id

#Ingress
    ingress {
    from_port = 22
    to_port = 22
    protocol = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
    description = "SSH open"
    }

    ingress {
    from_port = 8080
    to_port = 8080
    protocol = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
    description = "React + Nginx open"
    }

#Outgress
    egress {
    from_port = 0
    to_port = 0
    protocol = "-1"
    cidr_blocks = ["0.0.0.0/0"]
    description = "All access open outbond"
    }
}

#ec2 Instance
resource "aws_instance" "my_instance" {
  key_name = aws_key_pair.my_key.key_name
  security_groups = [aws_security_group.my_security_group.name]
  instance_type = var.ec2_instance_type
  ami = var.ec2-ami-id
  tags = {
    Name = "mega-shop-app"
    }
}